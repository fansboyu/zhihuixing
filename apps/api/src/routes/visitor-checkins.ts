import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { canGuardProperty, getCurrentUser } from "../utils/authz.js";
import { scanPassSchema } from "../utils/schemas.js";
import { parseBody, parseQuery } from "../utils/validate.js";

const checkinListQuerySchema = z.object({
  propertyId: z.string().uuid().optional()
});

export const visitorCheckinRoutes: FastifyPluginAsync = async (app) => {
  app.post("/visitor-checkins/scan", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const body = parseBody(scanPassSchema, request.body);

    const pass = await app.prisma.visitorPass.findUnique({
      where: { token: body.token },
      include: { application: true }
    });
    if (!pass) throw app.httpErrors.notFound("二维码无效");
    if (!canGuardProperty(user, pass.application.propertyId)) throw app.httpErrors.forbidden("无核销权限");
    if (pass.status !== "active") throw app.httpErrors.badRequest("二维码已使用或已失效");
    if (pass.application.status !== "approved") throw app.httpErrors.badRequest("申请未审批通过，不能核销");

    const now = new Date();
    if (now < pass.validFrom) throw app.httpErrors.badRequest("未到允许访问时间");
    if (now > pass.validUntil) throw app.httpErrors.badRequest("二维码已过期");

    const result = await app.prisma.$transaction(async (tx) => {
      const checkin = await tx.visitorCheckin.create({
        data: {
          applicationId: pass.applicationId,
          passId: pass.id,
          checkedById: user.id,
          location: body.location,
          remark: body.remark
        }
      });
      await tx.visitorPass.update({
        where: { id: pass.id },
        data: { status: "used", usedAt: now, usedById: user.id }
      });
      const application = await tx.visitorApplication.update({
        where: { id: pass.applicationId },
        data: { status: "checked_in", checkedInAt: now }
      });
      return { checkin, application };
    });

    return result;
  });

  app.get("/visitor-checkins", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(checkinListQuerySchema, request.query);
    const propertyId = user.role === "super_admin" ? query.propertyId : user.propertyId ?? undefined;

    const checkins = await app.prisma.visitorCheckin.findMany({
      where: {
        application: {
          propertyId,
          applicantUserId: user.role === "company_staff" ? user.id : undefined
        }
      },
      include: {
        checkedBy: { select: { id: true, nickname: true, phone: true } },
        application: { include: { hostCompany: true, visitArea: true } }
      },
      orderBy: { checkedAt: "desc" },
      take: 100
    });

    return { checkins };
  });
};

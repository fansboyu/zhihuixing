import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { getCurrentUser } from "../utils/authz.js";
import { parseQuery } from "../utils/validate.js";

const latestPassQuerySchema = z.object({
  applicationId: z.string().uuid().optional()
});

export const visitorPassRoutes: FastifyPluginAsync = async (app) => {
  app.get("/visitor-passes/latest", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(latestPassQuerySchema, request.query);

    const pass = await app.prisma.visitorPass.findFirst({
      where: {
        status: "active",
        applicationId: query.applicationId,
        application: {
          applicantUserId: user.role === "company_staff" ? user.id : undefined,
          propertyId: user.role === "super_admin" ? undefined : user.propertyId ?? undefined
        }
      },
      include: {
        application: {
          include: { hostCompany: true, visitArea: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    if (!pass) throw app.httpErrors.notFound("暂无可展示的访客二维码");
    return { pass };
  });
};

import crypto from "node:crypto";
import type { FastifyInstance, FastifyPluginAsync } from "fastify";
import type { User } from "@prisma/client";
import QRCode from "qrcode";
import { z } from "zod";
import { config } from "../config.js";
import { canApproveCompany, canManageProperty, getCurrentUser } from "../utils/authz.js";
import {
  createVisitorApplicationSchema,
  idParamsSchema,
  rejectApplicationSchema
} from "../utils/schemas.js";
import { parseBody, parseParams, parseQuery } from "../utils/validate.js";

const listApplicationsQuerySchema = z.object({
  status: z.enum(["pending", "approved", "rejected", "cancelled", "expired", "checked_in"]).optional(),
  propertyId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional()
});

async function listApplications(app: FastifyInstance, user: User, query: z.infer<typeof listApplicationsQuerySchema>) {
  const where: Record<string, unknown> = { status: query.status };
  if (query.propertyId) where.propertyId = query.propertyId;
  if (query.companyId) where.hostCompanyId = query.companyId;

  if (user.role === "company_staff") {
    where.OR = [
      { applicantUserId: user.id },
      { hostCompany: { approvers: { some: { userId: user.id, status: "active" } } } }
    ];
  } else if (user.role !== "super_admin" && user.propertyId) {
    where.propertyId = user.propertyId;
  }

  return app.prisma.visitorApplication.findMany({
    where,
    include: {
      hostCompany: true,
      visitArea: true,
      applicant: { select: { id: true, nickname: true, phone: true } },
      approvedBy: { select: { id: true, nickname: true, phone: true } },
      rejectedBy: { select: { id: true, nickname: true, phone: true } },
      passes: { orderBy: { createdAt: "desc" }, take: 1 }
    },
    orderBy: { createdAt: "desc" },
    take: 100
  });
}

export const visitorApplicationRoutes: FastifyPluginAsync = async (app) => {
  app.post("/visitor-applications", { preHandler: app.authenticate }, async (request, reply) => {
    const user = await getCurrentUser(app, request.user.sub);
    const body = parseBody(createVisitorApplicationSchema, request.body);

    const company = await app.prisma.company.findUnique({ where: { id: body.hostCompanyId } });
    if (!company || company.status !== "active") throw app.httpErrors.badRequest("被访公司不存在");
    if (user.propertyId && user.propertyId !== company.propertyId) throw app.httpErrors.forbidden("不能跨物业提交访客申请");

    const visitStartTime = new Date(body.visitStartTime);
    const visitEndTime = new Date(body.visitEndTime);
    if (visitEndTime <= visitStartTime) throw app.httpErrors.badRequest("结束时间必须晚于开始时间");

    const application = await app.prisma.visitorApplication.create({
      data: {
        propertyId: company.propertyId,
        applicantUserId: user.id,
        visitorName: body.visitorName,
        visitorPhone: body.visitorPhone,
        visitorCompanyName: body.visitorCompanyName,
        hostName: body.hostName,
        hostPhone: body.hostPhone,
        hostCompanyId: body.hostCompanyId,
        visitAreaId: body.visitAreaId,
        visitPlaceText: body.visitPlaceText,
        visitStartTime,
        visitEndTime,
        visitReason: body.visitReason
      },
      include: { hostCompany: true, visitArea: true }
    });

    reply.code(201);
    return { application };
  });

  app.get("/visitor-applications", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(listApplicationsQuerySchema, request.query);
    const applications = await listApplications(app, user, query);
    return { applications };
  });

  app.get("/visitor-applications/pending", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(listApplicationsQuerySchema, { ...(request.query as object), status: "pending" });
    const applications = await listApplications(app, user, query);
    return { applications };
  });

  app.get("/visitor-applications/:id", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const { id } = parseParams(idParamsSchema, request.params);
    const application = await app.prisma.visitorApplication.findUnique({
      where: { id },
      include: {
        hostCompany: true,
        visitArea: true,
        applicant: { select: { id: true, nickname: true, phone: true } },
        passes: { orderBy: { createdAt: "desc" }, take: 1 },
        approvalLogs: { orderBy: { createdAt: "desc" } }
      }
    });
    if (!application) throw app.httpErrors.notFound("访客申请不存在");

    const canRead =
      canManageProperty(user, application.propertyId) ||
      user.id === application.applicantUserId ||
      (user.role === "guard" && user.propertyId === application.propertyId) ||
      (await canApproveCompany(app, user, application.hostCompanyId));
    if (!canRead) throw app.httpErrors.forbidden("无权查看该申请");

    return { application };
  });

  app.post("/visitor-applications/:id/approve", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const { id } = parseParams(idParamsSchema, request.params);
    const application = await app.prisma.visitorApplication.findUnique({ where: { id } });
    if (!application) throw app.httpErrors.notFound("访客申请不存在");
    if (application.status !== "pending") throw app.httpErrors.badRequest("只有待审核申请可以通过");
    if (!(await canApproveCompany(app, user, application.hostCompanyId))) throw app.httpErrors.forbidden("无审批权限");

    const token = crypto.randomBytes(24).toString("hex");
    const qrText = `${config.qrCodeBaseUrl}?token=${token}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrText);

    const result = await app.prisma.$transaction(async (tx) => {
      const updated = await tx.visitorApplication.update({
        where: { id },
        data: { status: "approved", approvedById: user.id, approvedAt: new Date() }
      });
      const pass = await tx.visitorPass.create({
        data: {
          applicationId: id,
          token,
          qrCodeDataUrl,
          validFrom: application.visitStartTime,
          validUntil: application.visitEndTime
        }
      });
      await tx.approvalLog.create({
        data: {
          applicationId: id,
          operatorId: user.id,
          action: "approve",
          beforeStatus: application.status,
          afterStatus: updated.status,
          remark: "审批通过并生成访客二维码"
        }
      });
      return { application: updated, pass };
    });

    return result;
  });

  app.post("/visitor-applications/:id/reject", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const { id } = parseParams(idParamsSchema, request.params);
    const body = parseBody(rejectApplicationSchema, request.body);
    const application = await app.prisma.visitorApplication.findUnique({ where: { id } });
    if (!application) throw app.httpErrors.notFound("访客申请不存在");
    if (application.status !== "pending") throw app.httpErrors.badRequest("只有待审核申请可以拒绝");
    if (!(await canApproveCompany(app, user, application.hostCompanyId))) throw app.httpErrors.forbidden("无审批权限");

    const updated = await app.prisma.$transaction(async (tx) => {
      const rejected = await tx.visitorApplication.update({
        where: { id },
        data: {
          status: "rejected",
          rejectedById: user.id,
          rejectedAt: new Date(),
          rejectReason: body.reason
        }
      });
      await tx.approvalLog.create({
        data: {
          applicationId: id,
          operatorId: user.id,
          action: "reject",
          beforeStatus: application.status,
          afterStatus: rejected.status,
          remark: body.reason
        }
      });
      return rejected;
    });

    return { application: updated };
  });
};

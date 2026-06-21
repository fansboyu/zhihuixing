import type { FastifyPluginAsync } from "fastify";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { canDispatchRepair, canManageProperty, canWorkRepair, getCurrentUser } from "../utils/authz.js";
import {
  assignRepairOrderSchema,
  createRepairOrderSchema,
  idParamsSchema,
  repairActionSchema
} from "../utils/schemas.js";
import { parseBody, parseParams, parseQuery } from "../utils/validate.js";

const listRepairOrdersQuerySchema = z.object({
  status: z
    .enum(["submitted", "dispatching", "assigned", "accepted", "in_progress", "completed", "confirmed", "cancelled", "rejected"])
    .optional(),
  propertyId: z.string().uuid().optional(),
  assignedToId: z.string().uuid().optional()
});

function jsonObject(data?: Record<string, unknown>): Prisma.InputJsonValue {
  return (data ?? {}) as Prisma.InputJsonValue;
}

async function addRepairLog(
  app: Parameters<FastifyPluginAsync>[0],
  data: {
    repairOrderId: string;
    operatorId: string;
    beforeStatus?: string;
    afterStatus: string;
    action: string;
    remark?: string;
    extraData?: Record<string, unknown>;
  }
) {
  await app.prisma.repairOrderLog.create({
    data: {
      repairOrderId: data.repairOrderId,
      operatorId: data.operatorId,
      beforeStatus: data.beforeStatus,
      afterStatus: data.afterStatus,
      action: data.action,
      remark: data.remark,
      extraData: jsonObject(data.extraData)
    }
  });
}

export const repairOrderRoutes: FastifyPluginAsync = async (app) => {
  app.post("/repair-orders", { preHandler: app.authenticate }, async (request, reply) => {
    const user = await getCurrentUser(app, request.user.sub);
    const body = parseBody(createRepairOrderSchema, request.body);
    const propertyId = user.propertyId ?? body.propertyId;
    if (!propertyId) throw app.httpErrors.badRequest("propertyId is required");
    if (user.propertyId && user.propertyId !== propertyId) throw app.httpErrors.forbidden("Cannot create repair order across properties");

    const order = await app.prisma.repairOrder.create({
      data: {
        propertyId,
        companyId: body.companyId ?? user.companyId,
        requesterId: user.id,
        title: body.title,
        description: body.description,
        category: body.category,
        priority: body.priority,
        status: "dispatching",
        visitAreaId: body.visitAreaId,
        locationText: body.locationText,
        extraData: jsonObject(body.extraData)
      },
      include: { requester: true, company: true, visitArea: true }
    });

    await addRepairLog(app, {
      repairOrderId: order.id,
      operatorId: user.id,
      afterStatus: order.status,
      action: "submit",
      remark: "Repair order submitted"
    });

    reply.code(201);
    return { order };
  });

  app.get("/repair-orders", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(listRepairOrdersQuerySchema, request.query);

    const where: Record<string, unknown> = {
      status: query.status,
      assignedToId: query.assignedToId
    };

    if (user.role === "super_admin") {
      where.propertyId = query.propertyId;
    } else if (user.propertyId) {
      where.propertyId = user.propertyId;
    }

    if (user.role === "company_staff") {
      where.requesterId = user.id;
    } else if (user.role === "maintenance_worker") {
      where.assignedToId = user.id;
    }

    const orders = await app.prisma.repairOrder.findMany({
      where,
      include: {
        requester: { select: { id: true, nickname: true, phone: true, role: true } },
        assignedTo: { select: { id: true, nickname: true, phone: true, role: true } },
        supervisor: { select: { id: true, nickname: true, phone: true, role: true } },
        company: true,
        visitArea: true
      },
      orderBy: { createdAt: "desc" },
      take: 100
    });

    return { orders };
  });

  app.get("/repair-orders/:id", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const { id } = parseParams(idParamsSchema, request.params);
    const order = await app.prisma.repairOrder.findUnique({
      where: { id },
      include: {
        requester: { select: { id: true, nickname: true, phone: true, role: true } },
        assignedTo: { select: { id: true, nickname: true, phone: true, role: true } },
        supervisor: { select: { id: true, nickname: true, phone: true, role: true } },
        company: true,
        visitArea: true,
        assignments: { orderBy: { createdAt: "desc" } },
        logs: { orderBy: { createdAt: "desc" } }
      }
    });
    if (!order) throw app.httpErrors.notFound("Repair order not found");

    const canRead =
      canManageProperty(user, order.propertyId) ||
      canDispatchRepair(user, order.propertyId) ||
      order.requesterId === user.id ||
      order.assignedToId === user.id;
    if (!canRead) throw app.httpErrors.forbidden("No permission to read this repair order");

    return { order };
  });

  app.post("/repair-orders/:id/assign", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const { id } = parseParams(idParamsSchema, request.params);
    const body = parseBody(assignRepairOrderSchema, request.body);
    const order = await app.prisma.repairOrder.findUnique({ where: { id } });
    if (!order) throw app.httpErrors.notFound("Repair order not found");
    if (!canDispatchRepair(user, order.propertyId)) throw app.httpErrors.forbidden("No permission to assign repair order");

    const worker = await app.prisma.user.findUnique({ where: { id: body.assignedToId } });
    if (!worker || !canWorkRepair(worker, order.propertyId)) throw app.httpErrors.badRequest("Assigned user must be a maintenance worker in this property");

    const updated = await app.prisma.$transaction(async (tx) => {
      const next = await tx.repairOrder.update({
        where: { id },
        data: {
          status: "assigned",
          assignedToId: worker.id,
          supervisorId: user.id,
          assignedAt: new Date()
        }
      });
      await tx.repairOrderAssignment.create({
        data: {
          repairOrderId: id,
          assignedById: user.id,
          assignedToId: worker.id,
          action: order.assignedToId ? "reassign" : "assign",
          remark: body.remark
        }
      });
      await tx.repairOrderLog.create({
        data: {
          repairOrderId: id,
          operatorId: user.id,
          beforeStatus: order.status,
          afterStatus: next.status,
          action: order.assignedToId ? "reassign" : "assign",
          remark: body.remark
        }
      });
      await tx.notification.create({
        data: {
          propertyId: order.propertyId,
          userId: worker.id,
          title: "New repair order assigned",
          content: order.title,
          bizType: "repair_order",
          bizId: order.id
        }
      });
      return next;
    });

    return { order: updated };
  });

  app.post("/repair-orders/:id/accept", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const { id } = parseParams(idParamsSchema, request.params);
    const body = parseBody(repairActionSchema, request.body);
    const order = await app.prisma.repairOrder.findUnique({ where: { id } });
    if (!order) throw app.httpErrors.notFound("Repair order not found");
    if (order.assignedToId !== user.id) throw app.httpErrors.forbidden("Only assigned worker can accept");
    if (order.status !== "assigned") throw app.httpErrors.badRequest("Only assigned orders can be accepted");

    const updated = await app.prisma.repairOrder.update({
      where: { id },
      data: { status: "accepted", acceptedAt: new Date() }
    });
    await addRepairLog(app, {
      repairOrderId: id,
      operatorId: user.id,
      beforeStatus: order.status,
      afterStatus: updated.status,
      action: "accept",
      remark: body.remark,
      extraData: body.extraData
    });
    return { order: updated };
  });

  app.post("/repair-orders/:id/start", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const { id } = parseParams(idParamsSchema, request.params);
    const body = parseBody(repairActionSchema, request.body);
    const order = await app.prisma.repairOrder.findUnique({ where: { id } });
    if (!order) throw app.httpErrors.notFound("Repair order not found");
    if (order.assignedToId !== user.id) throw app.httpErrors.forbidden("Only assigned worker can start");
    if (order.status !== "accepted" && order.status !== "assigned") throw app.httpErrors.badRequest("Order cannot be started");

    const updated = await app.prisma.repairOrder.update({
      where: { id },
      data: { status: "in_progress", startedAt: new Date() }
    });
    await addRepairLog(app, {
      repairOrderId: id,
      operatorId: user.id,
      beforeStatus: order.status,
      afterStatus: updated.status,
      action: "start",
      remark: body.remark,
      extraData: body.extraData
    });
    return { order: updated };
  });

  app.post("/repair-orders/:id/complete", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const { id } = parseParams(idParamsSchema, request.params);
    const body = parseBody(repairActionSchema, request.body);
    const order = await app.prisma.repairOrder.findUnique({ where: { id } });
    if (!order) throw app.httpErrors.notFound("Repair order not found");
    if (order.assignedToId !== user.id) throw app.httpErrors.forbidden("Only assigned worker can complete");
    if (order.status !== "in_progress" && order.status !== "accepted") throw app.httpErrors.badRequest("Order cannot be completed");

    const updated = await app.prisma.repairOrder.update({
      where: { id },
      data: { status: "completed", completedAt: new Date() }
    });
    await addRepairLog(app, {
      repairOrderId: id,
      operatorId: user.id,
      beforeStatus: order.status,
      afterStatus: updated.status,
      action: "complete",
      remark: body.remark,
      extraData: body.extraData
    });
    return { order: updated };
  });

  app.post("/repair-orders/:id/confirm", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const { id } = parseParams(idParamsSchema, request.params);
    const body = parseBody(repairActionSchema, request.body);
    const order = await app.prisma.repairOrder.findUnique({ where: { id } });
    if (!order) throw app.httpErrors.notFound("Repair order not found");
    const canConfirm = order.requesterId === user.id || canDispatchRepair(user, order.propertyId);
    if (!canConfirm) throw app.httpErrors.forbidden("No permission to confirm");
    if (order.status !== "completed") throw app.httpErrors.badRequest("Only completed orders can be confirmed");

    const updated = await app.prisma.repairOrder.update({
      where: { id },
      data: { status: "confirmed", confirmedAt: new Date() }
    });
    await addRepairLog(app, {
      repairOrderId: id,
      operatorId: user.id,
      beforeStatus: order.status,
      afterStatus: updated.status,
      action: "confirm",
      remark: body.remark,
      extraData: body.extraData
    });
    return { order: updated };
  });
};

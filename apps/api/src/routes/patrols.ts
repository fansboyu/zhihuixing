import type { FastifyPluginAsync } from "fastify";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { canDoPatrol, canManagePatrol, getCurrentUser } from "../utils/authz.js";
import {
  createPatrolPlanSchema,
  createPatrolPointSchema,
  createPatrolRouteSchema,
  createPatrolTaskSchema,
  idParamsSchema,
  scanPatrolPointSchema
} from "../utils/schemas.js";
import { parseBody, parseParams, parseQuery } from "../utils/validate.js";

const listByPropertyQuerySchema = z.object({
  propertyId: z.string().uuid().optional()
});

const listPatrolTasksQuerySchema = z.object({
  propertyId: z.string().uuid().optional(),
  status: z.enum(["pending", "in_progress", "completed", "missed", "timeout", "cancelled"]).optional(),
  assignedToId: z.string().uuid().optional()
});

function jsonObject(data?: Record<string, unknown>): Prisma.InputJsonValue {
  return (data ?? {}) as Prisma.InputJsonValue;
}

function getPropertyId(user: { propertyId: string | null }, requested?: string) {
  return user.propertyId ?? requested;
}

async function getRoutePointIds(app: Parameters<FastifyPluginAsync>[0], routeId: string) {
  const points = await app.prisma.patrolRoutePoint.findMany({
    where: { patrolRouteId: routeId },
    orderBy: { sortOrder: "asc" }
  });
  return points.map((point) => point.patrolPointId);
}

async function getRandomPointIds(app: Parameters<FastifyPluginAsync>[0], propertyId: string, count?: number) {
  const points = await app.prisma.patrolPoint.findMany({
    where: { propertyId, status: "active" },
    select: { id: true }
  });
  const shuffled = points.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count ?? points.length).map((point) => point.id);
}

export const patrolRoutes: FastifyPluginAsync = async (app) => {
  app.post("/patrol-points", { preHandler: app.authenticate }, async (request, reply) => {
    const user = await getCurrentUser(app, request.user.sub);
    const body = parseBody(createPatrolPointSchema, request.body);
    const propertyId = getPropertyId(user, body.propertyId);
    if (!propertyId) throw app.httpErrors.badRequest("propertyId is required");
    if (!canManagePatrol(user, propertyId)) throw app.httpErrors.forbidden("No permission to manage patrol points");

    const point = await app.prisma.patrolPoint.create({
      data: {
        propertyId,
        name: body.name,
        nfcTagId: body.nfcTagId,
        locationText: body.locationText,
        extraData: jsonObject(body.extraData)
      }
    });
    reply.code(201);
    return { point };
  });

  app.get("/patrol-points", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(listByPropertyQuerySchema, request.query);
    const propertyId = getPropertyId(user, query.propertyId);
    if (!propertyId) throw app.httpErrors.badRequest("propertyId is required");
    if (!canDoPatrol(user, propertyId)) throw app.httpErrors.forbidden("No permission to read patrol points");

    const points = await app.prisma.patrolPoint.findMany({
      where: { propertyId },
      orderBy: { createdAt: "desc" }
    });
    return { points };
  });

  app.post("/patrol-routes", { preHandler: app.authenticate }, async (request, reply) => {
    const user = await getCurrentUser(app, request.user.sub);
    const body = parseBody(createPatrolRouteSchema, request.body);
    const propertyId = getPropertyId(user, body.propertyId);
    if (!propertyId) throw app.httpErrors.badRequest("propertyId is required");
    if (!canManagePatrol(user, propertyId)) throw app.httpErrors.forbidden("No permission to manage patrol routes");

    const route = await app.prisma.$transaction(async (tx) => {
      const created = await tx.patrolRoute.create({
        data: { propertyId, name: body.name, mode: body.mode }
      });
      await tx.patrolRoutePoint.createMany({
        data: body.pointIds.map((pointId, index) => ({
          patrolRouteId: created.id,
          patrolPointId: pointId,
          sortOrder: index + 1
        }))
      });
      return tx.patrolRoute.findUniqueOrThrow({
        where: { id: created.id },
        include: { points: { include: { point: true }, orderBy: { sortOrder: "asc" } } }
      });
    });

    reply.code(201);
    return { route };
  });

  app.get("/patrol-routes", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(listByPropertyQuerySchema, request.query);
    const propertyId = getPropertyId(user, query.propertyId);
    if (!propertyId) throw app.httpErrors.badRequest("propertyId is required");
    if (!canDoPatrol(user, propertyId)) throw app.httpErrors.forbidden("No permission to read patrol routes");

    const routes = await app.prisma.patrolRoute.findMany({
      where: { propertyId },
      include: { points: { include: { point: true }, orderBy: { sortOrder: "asc" } } },
      orderBy: { createdAt: "desc" }
    });
    return { routes };
  });

  app.post("/patrol-plans", { preHandler: app.authenticate }, async (request, reply) => {
    const user = await getCurrentUser(app, request.user.sub);
    const body = parseBody(createPatrolPlanSchema, request.body);
    const propertyId = getPropertyId(user, body.propertyId);
    if (!propertyId) throw app.httpErrors.badRequest("propertyId is required");
    if (!canManagePatrol(user, propertyId)) throw app.httpErrors.forbidden("No permission to manage patrol plans");

    const plan = await app.prisma.patrolPlan.create({
      data: {
        propertyId,
        name: body.name,
        routeMode: body.routeMode,
        routeId: body.routeId,
        frequency: body.frequency,
        startTime: body.startTime,
        endTime: body.endTime,
        assignedRole: body.assignedRole,
        assignedUserId: body.assignedUserId,
        randomPointCount: body.randomPointCount,
        extraData: jsonObject(body.extraData)
      }
    });

    reply.code(201);
    return { plan };
  });

  app.get("/patrol-plans", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(listByPropertyQuerySchema, request.query);
    const propertyId = getPropertyId(user, query.propertyId);
    if (!propertyId) throw app.httpErrors.badRequest("propertyId is required");
    if (!canDoPatrol(user, propertyId)) throw app.httpErrors.forbidden("No permission to read patrol plans");

    const plans = await app.prisma.patrolPlan.findMany({
      where: { propertyId },
      include: { route: true, assignedUser: { select: { id: true, nickname: true, phone: true, role: true } } },
      orderBy: { createdAt: "desc" }
    });
    return { plans };
  });

  app.post("/patrol-tasks", { preHandler: app.authenticate }, async (request, reply) => {
    const user = await getCurrentUser(app, request.user.sub);
    const body = parseBody(createPatrolTaskSchema, request.body);
    const plan = await app.prisma.patrolPlan.findUnique({ where: { id: body.planId } });
    if (!plan) throw app.httpErrors.notFound("Patrol plan not found");
    if (!canManagePatrol(user, plan.propertyId)) throw app.httpErrors.forbidden("No permission to create patrol task");

    const assignedToId = body.assignedToId ?? plan.assignedUserId;
    if (!assignedToId) throw app.httpErrors.badRequest("assignedToId is required");

    const requiredPointIds =
      plan.routeMode === "fixed" && plan.routeId
        ? await getRoutePointIds(app, plan.routeId)
        : await getRandomPointIds(app, plan.propertyId, plan.randomPointCount ?? undefined);

    if (!requiredPointIds.length) throw app.httpErrors.badRequest("No patrol points available for this task");

    const task = await app.prisma.$transaction(async (tx) => {
      const created = await tx.patrolTask.create({
        data: {
          propertyId: plan.propertyId,
          planId: plan.id,
          routeId: plan.routeId,
          assignedToId,
          taskDate: new Date(body.taskDate),
          startAt: new Date(body.startAt),
          deadlineAt: new Date(body.deadlineAt),
          requiredPointIds
        }
      });
      await tx.notification.create({
        data: {
          propertyId: plan.propertyId,
          userId: assignedToId,
          title: "New patrol task",
          content: plan.name,
          bizType: "patrol_task",
          bizId: created.id
        }
      });
      return created;
    });

    reply.code(201);
    return { task };
  });

  app.get("/patrol-tasks", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(listPatrolTasksQuerySchema, request.query);
    const where: Record<string, unknown> = { status: query.status, assignedToId: query.assignedToId };

    if (user.role === "super_admin") {
      where.propertyId = query.propertyId;
    } else if (user.propertyId) {
      where.propertyId = user.propertyId;
    }
    if (user.role === "guard") where.assignedToId = user.id;

    const tasks = await app.prisma.patrolTask.findMany({
      where,
      include: {
        plan: true,
        route: true,
        assignedTo: { select: { id: true, nickname: true, phone: true, role: true } },
        records: { include: { point: true }, orderBy: { scannedAt: "asc" } }
      },
      orderBy: { startAt: "desc" },
      take: 100
    });
    return { tasks };
  });

  app.post("/patrol-tasks/:id/scan", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const { id } = parseParams(idParamsSchema, request.params);
    const body = parseBody(scanPatrolPointSchema, request.body);
    const task = await app.prisma.patrolTask.findUnique({
      where: { id },
      include: { records: true }
    });
    if (!task) throw app.httpErrors.notFound("Patrol task not found");
    if (!canDoPatrol(user, task.propertyId) || (user.role === "guard" && task.assignedToId !== user.id)) {
      throw app.httpErrors.forbidden("No permission to scan this patrol task");
    }
    if (task.status === "completed" || task.status === "cancelled") throw app.httpErrors.badRequest("Patrol task is closed");

    const point = await app.prisma.patrolPoint.findUnique({ where: { nfcTagId: body.nfcTagId } });
    if (!point || point.propertyId !== task.propertyId) throw app.httpErrors.notFound("Patrol point not found");

    const requiredPointIds = Array.isArray(task.requiredPointIds) ? task.requiredPointIds.map(String) : [];
    if (requiredPointIds.length && !requiredPointIds.includes(point.id)) {
      throw app.httpErrors.badRequest("This point is not required by the patrol task");
    }

    const result = await app.prisma.$transaction(async (tx) => {
      const record = await tx.patrolRecord.upsert({
        where: { taskId_pointId: { taskId: task.id, pointId: point.id } },
        update: {
          scannedById: user.id,
          scannedAt: new Date(),
          result: body.result,
          remark: body.remark,
          checkResult: jsonObject(body.checkResult)
        },
        create: {
          taskId: task.id,
          pointId: point.id,
          scannedById: user.id,
          result: body.result,
          remark: body.remark,
          checkResult: jsonObject(body.checkResult)
        }
      });

      if (body.result === "abnormal") {
        await tx.patrolException.create({
          data: {
            taskId: task.id,
            title: `${point.name} abnormal`,
            remark: body.remark,
            extraData: jsonObject(body.checkResult)
          }
        });
      }

      const scannedCount = await tx.patrolRecord.count({ where: { taskId: task.id } });
      const isComplete = requiredPointIds.length > 0 && scannedCount >= requiredPointIds.length;
      const updatedTask = await tx.patrolTask.update({
        where: { id: task.id },
        data: {
          status: isComplete ? "completed" : "in_progress",
          startedAt: task.startedAt ?? new Date(),
          completedAt: isComplete ? new Date() : undefined
        }
      });

      return { record, task: updatedTask };
    });

    return result;
  });

  app.get("/patrol-stats", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(listByPropertyQuerySchema, request.query);
    const propertyId = getPropertyId(user, query.propertyId);
    if (!propertyId) throw app.httpErrors.badRequest("propertyId is required");
    if (!canManagePatrol(user, propertyId)) throw app.httpErrors.forbidden("No permission to read patrol stats");

    const [total, completed, abnormalRecords] = await Promise.all([
      app.prisma.patrolTask.count({ where: { propertyId } }),
      app.prisma.patrolTask.count({ where: { propertyId, status: "completed" } }),
      app.prisma.patrolRecord.count({ where: { task: { propertyId }, result: "abnormal" } })
    ]);

    return {
      stats: {
        totalTasks: total,
        completedTasks: completed,
        completionRate: total ? completed / total : 0,
        abnormalRecords
      }
    };
  });
};

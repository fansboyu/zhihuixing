import { z } from "zod";

export const idParamsSchema = z.object({
  id: z.string().uuid()
});

export const devLoginSchema = z.object({
  phone: z.string().min(5),
  nickname: z.string().optional(),
  role: z
    .enum([
      "super_admin",
      "property_admin",
      "company_staff",
      "receptionist",
      "guard",
      "maintenance_supervisor",
      "maintenance_worker"
    ])
    .optional(),
  propertyId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional()
});

export const createVisitorApplicationSchema = z.object({
  visitorName: z.string().min(1),
  visitorPhone: z.string().min(5),
  visitorCompanyName: z.string().optional(),
  hostName: z.string().min(1),
  hostPhone: z.string().optional(),
  hostCompanyId: z.string().uuid(),
  visitAreaId: z.string().uuid().optional(),
  visitPlaceText: z.string().min(1),
  visitStartTime: z.string().datetime(),
  visitEndTime: z.string().datetime(),
  visitReason: z.string().optional()
});

export const rejectApplicationSchema = z.object({
  reason: z.string().min(1)
});

export const scanPassSchema = z.object({
  token: z.string().min(16),
  location: z.string().optional(),
  remark: z.string().optional()
});

export const createRepairOrderSchema = z.object({
  propertyId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional(),
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string().optional(),
  priority: z.enum(["low", "normal", "urgent"]).default("normal"),
  visitAreaId: z.string().uuid().optional(),
  locationText: z.string().min(1),
  extraData: z.record(z.unknown()).optional()
});

export const assignRepairOrderSchema = z.object({
  assignedToId: z.string().uuid(),
  remark: z.string().optional()
});

export const repairActionSchema = z.object({
  remark: z.string().optional(),
  extraData: z.record(z.unknown()).optional()
});

export const createPatrolPointSchema = z.object({
  propertyId: z.string().uuid().optional(),
  name: z.string().min(1),
  nfcTagId: z.string().min(1),
  locationText: z.string().min(1),
  extraData: z.record(z.unknown()).optional()
});

export const createPatrolRouteSchema = z.object({
  propertyId: z.string().uuid().optional(),
  name: z.string().min(1),
  mode: z.enum(["fixed", "random"]).default("fixed"),
  pointIds: z.array(z.string().uuid()).min(1)
});

export const createPatrolPlanSchema = z.object({
  propertyId: z.string().uuid().optional(),
  name: z.string().min(1),
  routeMode: z.enum(["fixed", "random"]).default("fixed"),
  routeId: z.string().uuid().optional(),
  frequency: z.enum(["once", "daily", "weekly", "monthly"]).default("daily"),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  assignedRole: z
    .enum([
      "super_admin",
      "property_admin",
      "company_staff",
      "receptionist",
      "guard",
      "maintenance_supervisor",
      "maintenance_worker"
    ])
    .optional(),
  assignedUserId: z.string().uuid().optional(),
  randomPointCount: z.number().int().positive().optional(),
  extraData: z.record(z.unknown()).optional()
});

export const createPatrolTaskSchema = z.object({
  planId: z.string().uuid(),
  assignedToId: z.string().uuid().optional(),
  taskDate: z.string().datetime(),
  startAt: z.string().datetime(),
  deadlineAt: z.string().datetime()
});

export const scanPatrolPointSchema = z.object({
  nfcTagId: z.string().min(1),
  result: z.enum(["normal", "abnormal", "skipped"]).default("normal"),
  remark: z.string().optional(),
  checkResult: z.record(z.unknown()).optional()
});

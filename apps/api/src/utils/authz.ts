import type { FastifyInstance } from "fastify";
import type { User } from "@prisma/client";

export async function getCurrentUser(app: FastifyInstance, userId: string) {
  const user = await app.prisma.user.findUnique({
    where: { id: userId },
    include: { approverCompanies: true }
  });
  if (!user || user.status !== "active") {
    throw app.httpErrors.unauthorized("用户不存在或已禁用");
  }
  return user;
}

export function canManageProperty(user: User, propertyId: string) {
  return user.role === "super_admin" || (user.role === "property_admin" && user.propertyId === propertyId);
}

export function canGuardProperty(user: User, propertyId: string) {
  return (
    canManageProperty(user, propertyId) ||
    ((user.role === "guard" || user.role === "receptionist") && user.propertyId === propertyId)
  );
}

export async function canApproveCompany(app: FastifyInstance, user: User, companyId: string) {
  if (user.role === "super_admin" || user.role === "property_admin") return true;
  const link = await app.prisma.companyApprover.findFirst({
    where: { userId: user.id, companyId, status: "active" }
  });
  return Boolean(link);
}

export function canDispatchRepair(user: User, propertyId: string) {
  return canManageProperty(user, propertyId) || (user.role === "maintenance_supervisor" && user.propertyId === propertyId);
}

export function canWorkRepair(user: User, propertyId: string) {
  return user.role === "maintenance_worker" && user.propertyId === propertyId;
}

export function canManagePatrol(user: User, propertyId: string) {
  return canManageProperty(user, propertyId);
}

export function canDoPatrol(user: User, propertyId: string) {
  return canManageProperty(user, propertyId) || (user.role === "guard" && user.propertyId === propertyId);
}

import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { getCurrentUser } from "../utils/authz.js";
import { parseQuery } from "../utils/validate.js";

const listQuerySchema = z.object({
  propertyId: z.string().uuid().optional()
});

const floorQuerySchema = z.object({
  buildingId: z.string().uuid()
});

const spaceUnitQuerySchema = z.object({
  propertyId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional()
});

function scopedPropertyId(userPropertyId: string | null, requested?: string) {
  return userPropertyId ?? requested;
}

export const catalogRoutes: FastifyPluginAsync = async (app) => {
  app.get("/properties", { preHandler: app.authenticate }, async () => {
    const properties = await app.prisma.property.findMany({
      where: { status: "active" },
      orderBy: { createdAt: "desc" }
    });
    return { properties };
  });

  app.get("/companies", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(listQuerySchema, request.query);
    const propertyId = scopedPropertyId(user.propertyId, query.propertyId);
    const companies = await app.prisma.company.findMany({
      where: { status: "active", propertyId },
      orderBy: { name: "asc" }
    });
    return { companies };
  });

  app.get("/visit-areas", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(listQuerySchema, request.query);
    const propertyId = scopedPropertyId(user.propertyId, query.propertyId);
    const visitAreas = await app.prisma.visitArea.findMany({
      where: { status: "active", propertyId },
      orderBy: { name: "asc" }
    });
    return { visitAreas };
  });

  app.get("/buildings", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(listQuerySchema, request.query);
    const propertyId = scopedPropertyId(user.propertyId, query.propertyId);
    const buildings = await app.prisma.building.findMany({
      where: { status: "active", propertyId },
      orderBy: { name: "asc" }
    });
    return { buildings };
  });

  app.get("/floors", { preHandler: app.authenticate }, async (request) => {
    const query = parseQuery(floorQuerySchema, request.query);
    const floors = await app.prisma.floor.findMany({
      where: { status: "active", buildingId: query.buildingId },
      orderBy: { sortOrder: "asc" }
    });
    return { floors };
  });

  app.get("/space-units", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    const query = parseQuery(spaceUnitQuerySchema, request.query);
    const propertyId = scopedPropertyId(user.propertyId, query.propertyId);
    const spaceUnits = await app.prisma.spaceUnit.findMany({
      where: { status: "active", propertyId, companyId: query.companyId },
      include: { building: true, floor: true, company: true },
      orderBy: { name: "asc" }
    });
    return { spaceUnits };
  });
};

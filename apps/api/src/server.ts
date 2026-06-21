import Fastify from "fastify";
import cors from "@fastify/cors";
import sensible from "@fastify/sensible";
import { ZodError } from "zod";
import { config } from "./config.js";
import { authPlugin } from "./plugins/auth.js";
import { prismaPlugin } from "./plugins/prisma.js";
import { authRoutes } from "./routes/auth.js";
import { catalogRoutes } from "./routes/catalog.js";
import { patrolRoutes } from "./routes/patrols.js";
import { repairOrderRoutes } from "./routes/repair-orders.js";
import { visitorApplicationRoutes } from "./routes/visitor-applications.js";
import { visitorCheckinRoutes } from "./routes/visitor-checkins.js";
import { visitorPassRoutes } from "./routes/visitor-passes.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });
await app.register(sensible);
await app.register(prismaPlugin);
await app.register(authPlugin);

await app.register(authRoutes, { prefix: "/api" });
await app.register(catalogRoutes, { prefix: "/api" });
await app.register(visitorApplicationRoutes, { prefix: "/api" });
await app.register(visitorPassRoutes, { prefix: "/api" });
await app.register(visitorCheckinRoutes, { prefix: "/api" });
await app.register(repairOrderRoutes, { prefix: "/api" });
await app.register(patrolRoutes, { prefix: "/api" });

app.get("/health", async () => ({ ok: true }));

app.setErrorHandler((error, request, reply) => {
  if (error instanceof ZodError) {
    reply.status(400).send({
      error: "Bad Request",
      message: "Invalid request payload",
      issues: error.issues
    });
    return;
  }

  request.log.error(error);
  const statusCode =
    typeof error === "object" && error !== null && "statusCode" in error && typeof error.statusCode === "number"
      ? error.statusCode
      : 500;

  reply.status(statusCode).send({
    error: error instanceof Error ? error.name : "InternalServerError",
    message: error instanceof Error ? error.message : "Internal server error"
  });
});

try {
  await app.listen({ host: "0.0.0.0", port: config.port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

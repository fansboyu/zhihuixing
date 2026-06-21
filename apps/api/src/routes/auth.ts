import type { FastifyPluginAsync } from "fastify";
import { devLoginSchema } from "../utils/schemas.js";
import { parseBody } from "../utils/validate.js";
import { getCurrentUser } from "../utils/authz.js";

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post("/auth/dev-login", async (request) => {
    const body = parseBody(devLoginSchema, request.body);
    const user = await app.prisma.user.upsert({
      where: { phone: body.phone },
      update: {
        nickname: body.nickname,
        role: body.role,
        propertyId: body.propertyId,
        companyId: body.companyId
      },
      create: {
        phone: body.phone,
        nickname: body.nickname,
        role: body.role ?? "company_staff",
        propertyId: body.propertyId,
        companyId: body.companyId
      }
    });
    const token = app.jwt.sign({ sub: user.id, role: user.role });
    return { token, user };
  });

  app.post("/auth/wechat-login", async () => {
    throw app.httpErrors.notImplemented("请配置 WECHAT_APP_ID/WECHAT_APP_SECRET 后接入 code2session");
  });

  app.get("/auth/me", { preHandler: app.authenticate }, async (request) => {
    const user = await getCurrentUser(app, request.user.sub);
    return { user };
  });
};

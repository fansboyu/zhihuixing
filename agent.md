# 智慧星物业管理项目 Agent 说明

本文档用于沉淀项目目标、技术路线、业务边界、数据库设计原则和后续开发约定。后续继续开发本项目时，应优先阅读本文档，再结合 `docs/`、`apps/api/prisma/schema.prisma` 和小程序页面代码推进。

## 一、项目总体目标

本项目是一个面向物业管理场景的微信小程序与后台服务，第一版重点不是做成大而全的平台，而是先跑通核心闭环：

1. 多物业项目管理。
2. 每个物业项目下支持多个入驻公司。
3. 不同角色进入小程序后看到不同工作台。
4. 第一阶段优先实现访客系统闭环。
5. 数据库和后端架构要为报修工单、智慧巡检提前留好扩展空间。

三大业务场景：

1. 访客系统：访客申请、企业/物业审批、二维码通行证、前台/保安扫码核销、到访记录。
2. 报修工单：企业/人员报修、主管派单、维修人员接单、开始处理、完成、确认。
3. 智慧巡检：物业配置 NFC 巡检点和路线，系统生成任务，保安按路线或随机点位巡检，后台统计报表。

当前第一优先级是访客系统，小程序端、后端 API、PostgreSQL 数据模型都要围绕“申请 -> 审批 -> 发码 -> 扫码核销 -> 记录统计”形成可演示闭环。

## 二、技术路线

### 小程序端

- 技术：微信原生小程序。
- 目录：`apps/miniprogram`。
- 网络请求封装：`apps/miniprogram/utils/request.js`。
- 后端地址配置：`apps/miniprogram/config.js`。
- UI 方向：蓝白卡片、角色工作台、任务优先、主操作突出。
- 页面组织应按角色和任务流呈现，避免只做功能菜单堆叠。

### 后端

- 技术：Fastify + TypeScript。
- ORM：Prisma。
- 数据库：PostgreSQL。
- 鉴权：JWT。
- 本地调试阶段保留 `dev-login`，后续替换或补充微信 `code2session` 登录。
- 目录：`apps/api`。
- 入口：`apps/api/src/server.ts`。
- 路由：`apps/api/src/routes`。

### 数据库

- 数据库采用 PostgreSQL。
- Schema 管理由 Prisma 维护。
- 模型文件：`apps/api/prisma/schema.prisma`。
- 种子数据：`apps/api/prisma/seed.ts`。
- 第一版使用 UUID 主键，便于多项目、多租户和后续外部集成。
- 所有业务主表都必须带 `property_id` 或能通过关联追溯到物业项目，避免多物业数据串场。

### Docker

- `docker-compose.yml` 当前包含：
  - `postgres`：PostgreSQL 16。
  - `api`：Fastify 后端服务。
- 当前 API 宿主机端口：`3100`。
- 当前小程序本地请求地址：

```js
apiBaseUrl: "http://127.0.0.1:3100/api"
```

真机预览时，不能使用 `127.0.0.1`，需要改为开发电脑局域网 IP。

## 三、角色设计

当前角色枚举以 `UserRole` 为准：

- `super_admin`：平台超级管理员。
- `property_admin`：物业管理员。
- `company_staff`：公司员工，也可作为企业访客审批人。
- `receptionist`：前台。
- `guard`：保安。
- `maintenance_supervisor`：维修主管。
- `maintenance_worker`：维修人员。

角色页面展示原则：

- 普通访客/公司人员：重点展示访客申请、我的申请、我的二维码、报修入口。
- 企业审批人员：重点展示待审核访客申请、审核记录、公司访客记录。
- 前台/保安：重点展示扫码核销、到访记录、巡检任务。
- 物业管理员：重点展示总览、访客记录、待审事项、公司/人员配置、巡检和报修统计。
- 维修主管：重点展示待派单工单、维修人员负载、工单状态流转。
- 维修人员：重点展示分配给自己的工单、接单、开始、完成。

小程序首页应根据角色生成不同的模块，而不是所有人看到完全相同的菜单。

## 四、访客系统闭环

### 业务流程

```text
公司人员或物业人员提交访客申请
  -> 企业审批人或物业管理员审核
  -> 审批通过后后端生成访客通行证和二维码 token
  -> 访客出示二维码
  -> 前台或保安扫码核销
  -> 系统记录到访时间、核销人员和核销结果
```

### 核心数据表

- `properties`：物业项目。
- `companies`：入驻公司。
- `users`：系统用户。
- `company_approvers`：公司审批人关系表，一家公司可对应多个审批人。
- `visitor_applications`：访客申请。
- `visitor_passes`：访客二维码通行证。
- `visitor_checkins`：访客核销/到访记录。
- `approval_logs`：审批日志。

### 审批原则

- 一个物业可以管理多个公司。
- 一个公司可以配置多个审批人员。
- 访客申请必须归属到具体物业，并尽量绑定到被访公司。
- 企业审批人只能审核自己有权限的公司申请。
- 物业管理员可以查看和处理物业范围内的数据。

### 二维码原则

- 二维码中不直接写入访客姓名、手机号、公司等敏感信息。
- 二维码只承载后端生成的 token 或 token URL。
- 扫码后必须由后端校验：
  - token 是否存在。
  - 通行证是否有效。
  - 访客申请是否已审批通过。
  - 是否已过期。
  - 是否已使用。
  - 当前扫码人是否有前台、保安或物业管理员权限。
- 第一版采用“一次性二维码 + 有效期控制”。
- 后续可扩展短链接、动态二维码、离访登记、黑名单校验。

## 五、报修工单设计方向

报修模块当前不是第一阶段主战场，但数据库和 API 已预留基础能力。

建议第一版流程：

```text
提交报修
  -> 进入 dispatching 待派单
  -> 维修主管或物业管理员派单
  -> 维修人员接单 accepted
  -> 维修人员开始处理 in_progress
  -> 维修人员完成 completed
  -> 申请人或主管确认 confirmed
```

需要继续讨论的派单策略：

- 主管派单：所有工单先到维修主管，由主管指派人员。
- 广播抢单：同类维修人员都收到，先接单者负责。
- 自动轮派：系统根据轮值或当前工单数量自动分配。
- 技能派单：按电工、水工、空调、弱电等技能匹配。
- 区域派单：按楼栋、楼层或公司区域绑定维修人员。

数据库设计上应保留：

- `repair_orders`：工单主表。
- `repair_order_assignments`：派单、转派、接单历史。
- `repair_order_logs`：状态流转日志。

## 六、智慧巡检设计方向

智慧巡检用于管理保安巡检过程，通过 NFC 贴片记录巡检点位、时间和结果。

建议第一版流程：

```text
物业管理员配置 NFC 巡检点
  -> 配置固定路线或随机路线计划
  -> 系统生成巡检任务
  -> 到时间推送给保安
  -> 保安按任务扫描 NFC
  -> 系统记录点位、时间、结果、异常说明
  -> 必检点完成后任务自动完成
  -> 后台生成巡检统计报表
```

路线模式：

- 固定路线：按 `patrol_route_points.sort_order` 指定顺序巡检。
- 随机路线：任务生成时从可用点位中抽取，写入 `patrol_tasks.required_point_ids`。

核心表：

- `patrol_points`：NFC 巡检点。
- `patrol_routes`：巡检路线。
- `patrol_route_points`：路线点位顺序。
- `patrol_plans`：巡检计划。
- `patrol_tasks`：实际巡检任务。
- `patrol_records`：扫码打卡记录。
- `patrol_exceptions`：异常记录。

## 七、JSONB 使用原则

PostgreSQL 支持 JSONB，但本项目不能把核心业务字段都塞进 JSON。

必须使用普通字段的内容：

- 权限控制字段，例如 `property_id`、`company_id`、`user_id`。
- 状态字段，例如 `status`、`priority`。
- 时间字段，例如 `visit_start_time`、`visit_end_time`、`assigned_at`。
- 高频查询字段，例如 `phone`、`token`、`nfc_tag_id`。
- 统计字段，例如工单状态、任务状态、到访时间。

适合使用 JSONB 的内容：

- 动态表单扩展字段。
- 维修补充信息。
- 巡检检查项结果。
- 第三方设备回调原文。
- 暂未稳定下来的扩展配置。

原则：

```text
要权限控制、查询、筛选、排序、统计的字段，用普通列。
只做补充配置、动态表单、扩展结果的内容，用 JSONB。
```

## 八、当前已实现的主要 API

访客：

- `POST /api/visitor-applications`
- `GET /api/visitor-applications`
- `GET /api/visitor-applications/pending`
- `POST /api/visitor-applications/:id/approve`
- `POST /api/visitor-applications/:id/reject`
- `GET /api/visitor-passes/latest`
- `POST /api/visitor-checkins/scan`
- `GET /api/visitor-checkins`

报修：

- `POST /api/repair-orders`
- `GET /api/repair-orders`
- `GET /api/repair-orders/:id`
- `POST /api/repair-orders/:id/assign`
- `POST /api/repair-orders/:id/accept`
- `POST /api/repair-orders/:id/start`
- `POST /api/repair-orders/:id/complete`
- `POST /api/repair-orders/:id/confirm`

巡检：

- `POST /api/patrol-points`
- `GET /api/patrol-points`
- `POST /api/patrol-routes`
- `GET /api/patrol-routes`
- `POST /api/patrol-plans`
- `GET /api/patrol-plans`
- `POST /api/patrol-tasks`
- `GET /api/patrol-tasks`
- `POST /api/patrol-tasks/:id/scan`
- `GET /api/patrol-stats`

目录和实现以代码为准，新增接口时需要同步更新本文档或 `docs/`。

## 九、本地开发和验证命令

安装依赖：

```bash
npm install
```

后端编译：

```bash
npm run api:build
```

Prisma 生成：

```bash
npm run api:prisma:generate
```

本地 Docker 启动：

```bash
docker compose -p smart-property up -d --build
```

查看服务状态：

```bash
docker compose -p smart-property ps
```

查看 API 日志：

```bash
docker compose -p smart-property logs api --tail=120
```

健康检查：

```bash
curl http://127.0.0.1:3100/health
```

小程序开发工具打开目录：

```text
apps/miniprogram
```

## 十、开发约定

1. 修改数据库结构时，优先修改 `schema.prisma`，并同步生成迁移。
2. 业务状态流转必须写日志表，例如访客审批、工单派单、巡检异常。
3. 所有跨物业数据查询必须带物业范围过滤。
4. 小程序页面应优先服务角色任务，不要把所有入口平均铺开。
5. 访客二维码只能作为通行 token，不承载敏感个人信息。
6. 后端接口返回结构尽量稳定，小程序端不要直接依赖数据库字段名的偶然细节。
7. 演示数据放在 `seed.ts`，不要写死在小程序页面里。
8. 新增角色或页面时，需要同步更新 `apps/miniprogram/utils/role-config.js`。
9. UI 风格保持蓝白、卡片、轻量渐变、任务优先、主按钮醒目。
10. 当前阶段可以保留 `dev-login` 方便演示，但上线前必须接入微信登录和正式权限校验。

## 十一、第一版验收目标

访客系统第一版完成标准：

- 物业管理员可管理物业范围内访客记录。
- 公司审批人员可看到本公司待审批访客申请。
- 申请通过后能生成二维码通行证。
- 前台或保安可扫码核销二维码。
- 核销后能看到到访记录。
- 小程序不同角色能看到不同工作台。
- 后端 Docker 一键启动，API 健康检查通过。
- PostgreSQL 中有清晰的业务表和演示 seed 数据。

报修和巡检第一版准备标准：

- 数据模型已预留。
- 基础 API 已具备可演示能力。
- 小程序保留入口和基础页面。
- 后续可在不推翻整体架构的前提下继续增强流程。

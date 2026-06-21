# 访客系统第一阶段闭环

第一阶段先实现访客闭环；当前后端已经预留并补充了报修工单、智慧巡检的数据库和基础 API。整体架构说明见 `docs/backend-architecture.md`。

## 技术栈

- 小程序端：微信原生小程序
- 后端：Fastify + TypeScript
- 数据库：PostgreSQL
- ORM：Prisma
- 鉴权：JWT，当前提供 `dev-login` 方便本地测试，后续接微信 `code2session`
- 二维码：审批通过后后端生成二维码 DataURL，小程序直接展示

## 业务关系

- 一个物业 `Property` 可以管理多个公司 `Company`
- 一个公司可以配置多个审批人 `CompanyApprover`
- 访客申请 `VisitorApplication` 归属一个物业和一个被访公司
- 审批通过后生成访客通行证 `VisitorPass`
- 前台或保安扫码后生成核销记录 `VisitorCheckin`

## 本地启动

1. 启动 PostgreSQL

```bash
docker compose up -d postgres
```

2. 准备后端环境变量

```bash
cp apps/api/.env.example apps/api/.env
```

3. 安装依赖并初始化数据库

```bash
npm install
npm run api:prisma:generate
npm run api:prisma:migrate -- --name init
npm run api:prisma:seed
```

4. 启动后端

```bash
npm run api:dev
```

5. 微信开发者工具打开 `apps/miniprogram`

本地调试时，小程序请求地址在 `apps/miniprogram/config.js`：

```js
apiBaseUrl: "http://127.0.0.1:3100/api"
```

## 测试账号

小程序“我”页面可以切换测试身份：

- 物业管理员：`18550108288`
- 朗浩公司审批人：`13022182078`
- 前台/保安：`13900000001`

推荐验证流程：

1. 使用物业管理员或公司审批人提交访客申请
2. 进入待审核申请，点击通过
3. 进入二维码展示，查看访客二维码
4. 切换到前台/保安身份
5. 进入核销二维码，扫码或粘贴 token 核销
6. 进入核销记录，确认已到访记录

## 后续扩展点

- 接入微信手机号授权和 `code2session`
- 审批可增加短信/公众号通知
- 二维码可改为短链接，避免二维码内容过长
- 增加离访登记 `checked_out`
- 报修工单可以新增 `repair_orders`、`repair_assignments`、`repair_logs`
- 智慧巡检可以新增 `patrol_points`、`patrol_routes`、`patrol_records`，NFC 标签写入巡检点 ID

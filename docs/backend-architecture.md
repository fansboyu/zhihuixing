# 智慧星物业后端与数据库架构

当前后端采用 `Fastify + TypeScript + Prisma + PostgreSQL`，数据库按“物业平台底座 + 三个业务模块”设计。

## 1. 平台底座

基础组织与空间：

- `properties`：物业项目
- `buildings`：楼栋
- `floors`：楼层
- `space_units`：房间、办公单元、商铺等
- `visit_areas`：访问/报修可选择的区域
- `companies`：入驻公司/租户公司
- `users`：所有人员
- `company_approvers`：公司访客审批人，一个公司可配置多名审批人

人员角色：

- `super_admin`：平台超管
- `property_admin`：物业管理员
- `company_staff`：公司员工/企业审批人
- `receptionist`：前台
- `guard`：保安
- `maintenance_supervisor`：维修主管
- `maintenance_worker`：维修人员

## 2. 访客模块

核心表：

- `visitor_applications`：访客申请
- `visitor_passes`：访客二维码通行证
- `visitor_checkins`：前台/保安核销记录
- `approval_logs`：审批日志

闭环：

```text
公司人员/物业提交访客申请
  -> 公司审批人或物业管理员审批
  -> 后端生成 token 和二维码
  -> 前台/保安扫码核销
  -> 记录到访时间和核销人
```

二维码只保存 `token`，不把访客姓名、手机号等敏感信息写进二维码。扫码后由后端校验：

- token 是否存在
- 是否审批通过
- 是否过期
- 是否已经使用
- 扫码人是否是前台/保安/管理员

第一版采用“一次性二维码 + 有效期控制”。

## 3. 报修工单模块

核心表：

- `repair_orders`：报修工单主表
- `repair_order_assignments`：派单/转派/接单历史
- `repair_order_logs`：状态流转日志

第一版流程：

```text
提交报修
  -> 进入 dispatching
  -> 维修主管或物业管理员派单
  -> 维修人员接单 accepted
  -> 维修人员开始 in_progress
  -> 维修人员完成 completed
  -> 申请人/主管确认 confirmed
```

后续可以在现有表上扩展：

- 抢单模式：同一工单广播给多个维修人员
- 自动轮派：根据维修人员当前工单数自动分配
- 按技能派单：电工、水工、空调工等
- 按区域派单：楼栋/楼层绑定维修人员

## 4. 智慧巡检模块

核心表：

- `patrol_points`：NFC 巡检点
- `patrol_routes`：巡检路线
- `patrol_route_points`：路线点位顺序
- `patrol_plans`：巡检计划
- `patrol_tasks`：实际巡检任务
- `patrol_records`：NFC 打卡记录
- `patrol_exceptions`：异常记录

第一版流程：

```text
物业管理员配置 NFC 点位
  -> 配置固定路线或随机点位计划
  -> 生成巡检任务并推送给保安
  -> 保安按任务扫描 NFC
  -> 系统记录点位、时间、结果
  -> 全部必检点完成后任务自动 completed
```

支持路线：

- 固定路线：按 `patrol_route_points.sort_order` 巡检
- 随机路线：任务生成时从 `patrol_points` 抽取点位，写入 `patrol_tasks.required_point_ids`

## 5. JSONB 使用原则

核心查询字段使用普通列，例如：

- `property_id`
- `company_id`
- `status`
- `assigned_to_id`
- `visit_start_time`
- `nfc_tag_id`

动态扩展字段使用 JSONB：

- `repair_orders.extra_data`
- `repair_order_logs.extra_data`
- `patrol_points.extra_data`
- `patrol_plans.extra_data`
- `patrol_records.check_result`

原则：

```text
要权限控制、查询、筛选、排序、统计的字段，用普通列。
只做扩展表单、补充配置、检查项结果的内容，用 JSONB。
```

## 6. 当前已实现 API 模块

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

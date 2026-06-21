# 智慧星物业管理后端部署说明（Docker + PostgreSQL + Caddy）

本文档用于云主机部署参考，适合服务器上已经部署了其他应用，并希望使用 Caddy 统一反向代理 HTTPS 域名的场景。

## 1. 当前后端服务参数

当前项目后端采用：

- 后端框架：Fastify + TypeScript
- ORM：Prisma
- 数据库：PostgreSQL 16
- 部署方式：Docker Compose
- API 容器内部端口：`3000`
- API 当前主机映射端口：`3100`
- 健康检查地址：`/health`
- API 前缀：`/api`

当前 `docker-compose.yml` 中的核心参数：

```yaml
services:
  postgres:
    image: postgres:16
    container_name: smart-property-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: smart_property
    volumes:
      - smart_property_pgdata:/var/lib/postgresql/data

  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
    container_name: smart-property-api
    restart: unless-stopped
    depends_on:
      - postgres
    environment:
      DATABASE_URL: postgresql://postgres:postgres@postgres:5432/smart_property?schema=public
      JWT_SECRET: local-dev-secret-change-me
      PORT: 3000
      QR_CODE_BASE_URL: smart-property://visitor-pass
      RUN_SEED: "true"
    ports:
      - "3100:3000"
```

正式部署时，至少要修改：

- `POSTGRES_PASSWORD`
- `DATABASE_URL` 中的密码
- `JWT_SECRET`
- `QR_CODE_BASE_URL`
- 小程序端 `apiBaseUrl`

## 2. 推荐部署拓扑

推荐让 Caddy 监听公网 `80/443`，后端 API 只监听本机端口，不直接暴露给公网。

```text
用户/小程序
  -> https://zhihuixing-api.englishlisten.cn
  -> Caddy
  -> 127.0.0.1:3100
  -> smart-property-api 容器:3000
  -> smart-property-postgres 容器:5432
```

PostgreSQL 不建议映射到公网端口。

## 3. 端口规划

如果云主机已经有其他应用，需要先确认端口占用。

常用端口：

```text
80    Caddy HTTP
443   Caddy HTTPS
3100  智慧星物业 API 本机端口
5432  PostgreSQL 容器内部端口，不对公网开放
```

检查端口占用：

```bash
ss -lntp
```

如果 `3100` 已被占用，可以把 compose 改为其他端口，例如：

```yaml
ports:
  - "3101:3000"
```

然后 Caddy 反代到：

```text
127.0.0.1:3101
```

## 4. 生产环境 Compose 建议

建议在服务器上创建一个生产版 compose 文件，例如：

```bash
cp docker-compose.yml docker-compose.prod.yml
```

推荐生产版示例：

```yaml
services:
  postgres:
    image: postgres:16
    container_name: smart-property-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: smart_property
      POSTGRES_PASSWORD: 请替换为强密码
      POSTGRES_DB: smart_property
    volumes:
      - smart_property_pgdata:/var/lib/postgresql/data
    networks:
      - smart_property_net

  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
    container_name: smart-property-api
    restart: unless-stopped
    depends_on:
      - postgres
    environment:
      DATABASE_URL: postgresql://smart_property:请替换为强密码@postgres:5432/smart_property?schema=public
      JWT_SECRET: 请替换为至少32位随机字符串
      PORT: 3000
      QR_CODE_BASE_URL: https://zhihuixing-api.englishlisten.cn/visitor-pass
      RUN_SEED: "false"
      WECHAT_APP_ID: 小程序AppID
      WECHAT_APP_SECRET: 小程序AppSecret
    ports:
      - "127.0.0.1:3100:3000"
    networks:
      - smart_property_net

volumes:
  smart_property_pgdata:

networks:
  smart_property_net:
    name: smart_property_net
```

重点说明：

- `ports: "127.0.0.1:3100:3000"` 表示 API 只允许本机访问，公网不能直接访问。
- Caddy 和 API 在同一台机器上时，这是更安全的配置。
- `POSTGRES_PASSWORD` 和 `DATABASE_URL` 里的密码必须一致。
- `JWT_SECRET` 不要使用默认值。

## 5. Caddy 反向代理配置

假设域名是：

```text
zhihuixing-api.englishlisten.cn
```

Caddyfile 示例：

```caddyfile
zhihuixing-api.englishlisten.cn {
    encode gzip zstd

    reverse_proxy 127.0.0.1:3100

    header {
        X-Content-Type-Options nosniff
        X-Frame-Options DENY
        Referrer-Policy no-referrer-when-downgrade
    }
}
```

如果你的 Caddy 已经代理了其他应用，只需要追加一个新的站点块：

```caddyfile
existing-app.example.com {
    reverse_proxy 127.0.0.1:3000
}

zhihuixing-api.englishlisten.cn {
    reverse_proxy 127.0.0.1:3100
}
```

重新加载 Caddy：

```bash
caddy reload --config /etc/caddy/Caddyfile
```

如果 Caddy 是 Docker 部署，常见方式是：

```bash
docker exec caddy caddy reload --config /etc/caddy/Caddyfile
```

具体容器名以服务器实际情况为准。

## 6. 域名和防火墙

域名解析：

```text
zhihuixing-api.englishlisten.cn -> 云主机公网 IP
```

云服务器安全组/防火墙开放：

```text
80/tcp
443/tcp
```

不建议开放：

```text
3100/tcp
5432/tcp
```

如果你采用 `127.0.0.1:3100:3000` 映射，公网本身也访问不到 `3100`。

## 7. 部署步骤

### 7.1 上传代码

在服务器目标目录，例如：

```bash
mkdir -p /opt/smart-property
cd /opt/smart-property
```

上传项目代码后，进入项目根目录。

### 7.2 配置生产 compose

创建或修改：

```bash
docker-compose.prod.yml
```

确认以下参数已经替换：

```text
POSTGRES_PASSWORD
DATABASE_URL
JWT_SECRET
QR_CODE_BASE_URL
WECHAT_APP_ID
WECHAT_APP_SECRET
```

### 7.3 启动服务

```bash
docker compose -p smart-property -f docker-compose.prod.yml up -d --build
```

查看状态：

```bash
docker compose -p smart-property -f docker-compose.prod.yml ps
```

查看日志：

```bash
docker compose -p smart-property -f docker-compose.prod.yml logs api --tail=120
```

正常日志应看到：

```text
No pending migrations to apply.
Seed completed
Server listening at http://0.0.0.0:3000
```

### 7.4 本机健康检查

服务器上执行：

```bash
curl http://127.0.0.1:3100/health
```

预期返回：

```json
{"ok":true}
```

### 7.5 配置 Caddy

编辑 Caddyfile：

```bash
sudo nano /etc/caddy/Caddyfile
```

加入：

```caddyfile
zhihuixing-api.englishlisten.cn {
    encode gzip zstd
    reverse_proxy 127.0.0.1:3100
}
```

检查配置：

```bash
caddy validate --config /etc/caddy/Caddyfile
```

重新加载：

```bash
sudo caddy reload --config /etc/caddy/Caddyfile
```

### 7.6 域名健康检查

```bash
curl https://zhihuixing-api.englishlisten.cn/health
```

预期返回：

```json
{"ok":true}
```

## 8. 小程序端配置

部署后需要修改小程序接口地址：

文件：

```text
apps/miniprogram/config.js
```

生产配置：

```js
module.exports = {
  apiBaseUrl: "https://zhihuixing-api.englishlisten.cn/api"
};
```

微信小程序后台还需要配置合法服务器域名：

```text
request 合法域名：https://zhihuixing-api.englishlisten.cn
```

注意：

- 小程序正式环境必须使用 HTTPS。
- 域名需要备案或符合微信平台要求。
- 不要在正式小程序里使用 `http://127.0.0.1:3100/api`。

## 9. 数据库迁移和 seed 注意事项

当前 Dockerfile 启动命令：

```bash
npx prisma migrate deploy && if [ "$RUN_SEED" = "true" ]; then npm run prisma:seed; fi && node dist/src/server.js
```

这表示容器每次启动都会：

1. 执行数据库迁移。
2. 执行 seed。
3. 启动 API。

当前 seed 主要用于演示数据，适合开发和演示环境。

正式生产时要注意：

- 如果不希望每次启动都写入演示数据，应调整 Dockerfile 或启动命令。
- 可以拆成两个镜像命令：
  - 首次部署：执行 migrate 和必要初始化。
  - 日常启动：只执行 migrate deploy 和 API。

生产建议命令：

```dockerfile
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/server.js"]
```

如果仍想保留初始化数据，建议把生产初始化 seed 和演示 seed 分开。

## 10. 日常运维命令

查看容器：

```bash
docker compose -p smart-property -f docker-compose.prod.yml ps
```

查看 API 日志：

```bash
docker compose -p smart-property -f docker-compose.prod.yml logs api -f
```

查看 PostgreSQL 日志：

```bash
docker compose -p smart-property -f docker-compose.prod.yml logs postgres -f
```

重启 API：

```bash
docker compose -p smart-property -f docker-compose.prod.yml restart api
```

重新构建：

```bash
docker compose -p smart-property -f docker-compose.prod.yml up -d --build
```

进入数据库：

```bash
docker compose -p smart-property -f docker-compose.prod.yml exec postgres psql -U smart_property -d smart_property
```

备份数据库：

```bash
docker compose -p smart-property -f docker-compose.prod.yml exec -T postgres pg_dump -U smart_property smart_property > smart_property_$(date +%F).sql
```

恢复数据库：

```bash
cat smart_property_2026-06-21.sql | docker compose -p smart-property -f docker-compose.prod.yml exec -T postgres psql -U smart_property -d smart_property
```

## 11. 已有应用共存注意事项

如果云主机已有其他应用，重点检查：

1. Caddy 是否已经占用 `80/443`。
2. 新 API 不要抢占已有应用端口。
3. 每个应用使用不同的域名或路径。
4. Docker Compose project name 不要冲突。
5. 容器名不要冲突。
6. PostgreSQL volume 名不要冲突。

本项目建议固定 project name：

```bash
smart-property
```

启动时使用：

```bash
docker compose -p smart-property -f docker-compose.prod.yml up -d --build
```

如果已有服务器上有其他 PostgreSQL，也建议本项目先使用容器内 PostgreSQL，避免和已有数据库互相影响。

## 12. 路径代理方案（可选）

更推荐使用独立子域名：

```text
https://zhihuixing-api.englishlisten.cn
```

如果你必须挂到已有域名路径下，例如：

```text
https://example.com/smart-property
```

Caddy 可以写：

```caddyfile
example.com {
    handle_path /smart-property/* {
        reverse_proxy 127.0.0.1:3100
    }

    handle {
        reverse_proxy 127.0.0.1:3000
    }
}
```

但这种方式会影响 API 前缀和小程序配置，需要改成：

```js
apiBaseUrl: "https://example.com/smart-property/api"
```

第一版建议使用独立 API 子域名，少踩路径重写问题。

## 13. 上线前检查清单

上线前确认：

- [ ] 域名已解析到服务器。
- [ ] Caddy 可以申请 HTTPS 证书。
- [ ] 云服务器开放 `80/443`。
- [ ] API 只监听 `127.0.0.1:3100`。
- [ ] PostgreSQL 没有暴露公网端口。
- [ ] `POSTGRES_PASSWORD` 已换成强密码。
- [ ] `JWT_SECRET` 已换成强随机字符串。
- [ ] 小程序 `apiBaseUrl` 已换成 HTTPS 域名。
- [ ] 微信公众平台已配置 request 合法域名。
- [ ] `/health` 通过公网 HTTPS 可访问。
- [ ] 生产环境已决定是否禁用演示 seed。
- [ ] 已配置数据库备份策略。

## 14. 推荐的第一版生产参数

```text
API 内部端口: 3000
API 主机端口: 127.0.0.1:3100
PostgreSQL: 容器内部 postgres:5432
Caddy: 80/443
API 域名: https://zhihuixing-api.englishlisten.cn
小程序 apiBaseUrl: https://zhihuixing-api.englishlisten.cn/api
```

这样既能和已有应用共存，也能保证数据库和 API 内部端口不直接暴露到公网。

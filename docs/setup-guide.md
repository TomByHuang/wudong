# 乌东文旅管理后台 — 运行指南

## 前置环境

- **Node.js** >= 18.0.0
- **pnpm** >= 8.0.0（安装：`npm install -g pnpm`）
- **MySQL** 8.0+
- **Redis** 7.x

## 1. 安装依赖

```bash
cd ~/Desktop/wudong-admin
pnpm install
pnpm build:shared
```

## 2. 配置数据库

```bash
# 登录 MySQL 创建数据库
mysql -u root -p
CREATE DATABASE IF NOT EXISTS wudong_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
exit
```

## 3. 环境变量

复制 `packages/api/.env.example` 为 `packages/api/.env` 并修改：

```env
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DB=wudong_admin
JWT_SECRET=wudong-jwt-secret-2026
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

## 4. 初始化种子数据

```bash
cd packages/api
npx ts-node src/seed.ts
```

这会创建：
- 角色：`超级管理员`（拥有全部权限）
- 管理员：`admin / admin123`

## 5. 启动服务

```bash
# 终端1：启动 API
cd ~/Desktop/wudong-admin
pnpm dev:api

# 终端2：启动 Web 管理界面
pnpm dev:web
```

## 6. 验证

### API 健康检查
```bash
curl http://localhost:7001/api/admin/health
# 期望: {"code":0,"data":{"status":"ok","timestamp":"..."},"message":"success"}
```

### 登录测试
```bash
curl -X POST http://localhost:7001/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
# 期望: 返回 accessToken + refreshToken
```

### 角色列表（需替换 TOKEN）
```bash
TOKEN="<上一步获取的 accessToken>"
curl http://localhost:7001/api/admin/role/list?page=1&pageSize=20 \
  -H "Authorization: Bearer $TOKEN"
```

### Web 界面
浏览器打开 `http://localhost:3000`
- 自动跳转到登录页
- 输入 admin / admin123
- 登录成功后显示管理后台布局

### 小程序
微信开发者工具打开 `packages/miniapp/`
- 修改 `project.config.json` 中的 `appid`
- 编译运行，验证登录流程

## 7. 项目结构总览

```
wudong-admin/
├── packages/
│   ├── api/          Midway.js 后端 (端口 7001)
│   │   ├── src/
│   │   │   ├── controller/    10 个控制器
│   │   │   ├── service/       4 个服务
│   │   │   ├── middleware/    4 个中间件
│   │   │   ├── entity/        8 个实体
│   │   │   └── config/        2 个配置文件
│   │   └── seed.ts
│   ├── web/          React 管理界面 (端口 3000)
│   │   └── src/
│   │       ├── pages/         2 个页面 + 占位
│   │       ├── layouts/       1 个布局
│   │       ├── api/           API 封装
│   │       └── stores/        状态管理
│   ├── miniapp/      微信小程序
│   │   ├── pages/
│   │   │   ├── login/
│   │   │   └── index/
│   │   └── utils/
│   └── shared/       共享类型/常量
│       └── src/
│           ├── types/
│           ├── constants/
│           └── utils/
├── docs/
│   ├── superpowers/
│   │   ├── specs/    设计文档
│   │   └── plans/    实施计划
│   └── setup-guide.md
└── package.json
```

## 8. 使用到的端口

| 服务 | 端口 |
|------|------|
| API 后端 | 7001 |
| Web 前端 (dev) | 3000 |
| MySQL | 3306 |
| Redis | 6379 |

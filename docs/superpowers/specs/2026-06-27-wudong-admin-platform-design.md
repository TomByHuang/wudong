# 乌东文旅管理后台 — 平台管理员后台 MVP 设计文档

> 基于《乌东文旅_衣食住行_需求规格说明书_完整版》(V1.0, 2026-06-09)

## 1. 项目概述

构建乌东文旅综合服务平台的**平台管理员后台系统（模块6）**，覆盖 4 个终端：Web 管理界面、微信小程序（管理员端）、后端服务层、API 接口层。采用 MVP 策略分阶段交付。

### 1.1 项目定位

- **目标用户**：平台运营人员、管理员
- **核心价值**：统一管理用户、商家、订单、内容、运营配置
- **约束条件**：与另外 5 个业务模块保持技术栈一致

### 1.2 技术栈

| 层 | 技术 | 版本 |
|----|------|------|
| 后端框架 | Midway.js | v3.x |
| 数据库 | MySQL | 8.0+ |
| ORM | TypeORM | latest |
| 缓存 | Redis | 7.x |
| PC 管理界面 | React + Ant Design | 18.x + 5.x |
| 小程序 | 微信原生框架 | latest |
| 文件存储 | 阿里云 OSS | - |
| 支付 | 微信支付 | - |
| 包管理 | pnpm workspace | - |

### 1.3 项目结构

```
wudong-admin/
├── packages/
│   ├── api/                   # Midway.js 后端 (RESTful API)
│   │   ├── src/
│   │   │   ├── controller/    # 控制器层
│   │   │   ├── service/       # 业务逻辑层
│   │   │   ├── entity/        # TypeORM 实体
│   │   │   ├── middleware/    # JWT/权限/日志中间件
│   │   │   ├── schedule/      # 定时任务
│   │   │   └── config/        # 配置
│   │   └── package.json
│   ├── web/                   # React + Ant Design 管理界面
│   │   ├── src/
│   │   │   ├── pages/         # 页面
│   │   │   ├── components/    # 通用组件
│   │   │   ├── layouts/       # 布局
│   │   │   ├── hooks/         # 自定义 hooks
│   │   │   ├── services/      # API 封装
│   │   │   └── stores/        # 状态管理
│   │   └── package.json
│   ├── miniapp/               # 微信小程序 (管理员端)
│   │   ├── pages/
│   │   ├── components/
│   │   ├── services/
│   │   └── app.json
│   └── shared/                # 共享类型/常量/工具
│       ├── src/
│       │   ├── types/         # 核心类型定义
│       │   ├── constants/     # 枚举/常量
│       │   └── utils/         # 工具函数
│       └── package.json
├── pnpm-workspace.yaml
└── package.json
```

### 1.4 开发阶段

| Phase | 内容 | 预计 |
|-------|------|------|
| Phase 1 | 核心框架 + 认证 + RBAC | 1-2周 |
| Phase 2 | 用户管理 + 商家审核 | 1周 |
| Phase 3 | 订单管理 + 内容审核 | 1周 |
| Phase 4 | 运营管理 + 收尾联调 | 1周 |

## 2. 数据库模型 (MVP 8核心表)

### 2.1 admin_user（管理员账号）

```typescript
@Entity('admin_user')
class AdminUser {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) username: string;
  @Column() password: string;         // bcrypt hash
  @Column({ nullable: true }) realName: string;
  @Column({ nullable: true }) phone: string;
  @ManyToOne(() => AdminRole) role: AdminRole;
  @Column({ default: 1 }) status: number;   // 1:启用 0:禁用
  @Column({ nullable: true }) lastLoginAt: Date;
  @Column({ nullable: true }) lastLoginIp: string;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
```

### 2.2 admin_role（角色）

```typescript
@Entity('admin_role')
class AdminRole {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) name: string;
  @Column({ type: 'json', nullable: true }) permissions: string[];
  @Column({ default: 1 }) status: number;
  @Column({ nullable: true }) description: string;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
```

### 2.3 platform_user（C端用户）

```typescript
@Entity('platform_user')
class PlatformUser {
  @PrimaryGeneratedColumn() id: number;
  @Column({ nullable: true }) nickname: string;
  @Column({ nullable: true }) avatar: string;
  @Column({ nullable: true }) phone: string;
  @Column({ default: 1 }) status: number;
  @Column({ nullable: true }) lastLoginAt: Date;
  @CreateDateColumn() createdAt: Date;
  // ... 可根据需要扩展
}
```

### 2.4 merchant（商家账号）

```typescript
@Entity('merchant')
class Merchant {
  @PrimaryGeneratedColumn() id: number;
  @Column({ nullable: true }) companyName: string;
  @Column({ nullable: true }) contactName: string;
  @Column({ nullable: true }) contactPhone: string;
  @Column({ nullable: true }) moduleType: string;    // 所属模块 food/stay/ticket/etc
  @Column({ default: 1 }) status: number;             // 1:正常 0:禁用
  @Column({ default: 0 }) auditStatus: number;        // 0:待审 1:通过 2:驳回
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
```

### 2.5 merchant_review（入驻审核记录）

```typescript
@Entity('merchant_review')
class MerchantReview {
  @PrimaryGeneratedColumn() id: number;
  @ManyToOne(() => Merchant) merchant: Merchant;
  @Column({ type: 'json', nullable: true }) materials: object;  // 资质材料
  @Column({ default: 0 }) status: number;   // 0:待审 1:通过 2:驳回
  @Column({ nullable: true }) reviewBy: string;  // 审核人
  @Column({ nullable: true }) reviewOpinion: string;
  @Column({ nullable: true }) reviewedAt: Date;
  @CreateDateColumn() createdAt: Date;
}
```

### 2.6 admin_order（全站订单聚合视图）

```typescript
@Entity('admin_order')
class AdminOrder {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) orderNo: string;
  @Column() moduleCode: string;            // 来源模块
  @Column({ nullable: true }) moduleName: string;
  @Column({ type: 'decimal' }) amount: number;
  @Column({ nullable: true }) userId: number;
  @Column({ nullable: true }) userName: string;
  @Column({ nullable: true }) merchantId: number;
  @Column({ nullable: true }) merchantName: string;
  @Column({ default: 0 }) status: number;  // 订单状态
  @Column({ nullable: true }) paidAt: Date;
  @Column({ nullable: true }) remark: string;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
```

### 2.7 content_report（内容举报）

```typescript
@Entity('content_report')
class ContentReport {
  @PrimaryGeneratedColumn() id: number;
  @Column() reportType: string;       // travel_journal / comment
  @Column() targetId: number;
  @Column({ nullable: true }) reporterId: number;
  @Column({ nullable: true }) reporterName: string;
  @Column() reason: string;
  @Column({ default: 0 }) status: number;   // 0:待处理 1:已处理 2:忽略
  @Column({ nullable: true }) handledBy: string;
  @Column({ nullable: true }) handledAt: Date;
  @CreateDateColumn() createdAt: Date;
}
```

### 2.8 operation_log（操作日志）

```typescript
@Entity('operation_log')
class OperationLog {
  @PrimaryGeneratedColumn() id: number;
  @Column() operatorId: number;
  @Column({ nullable: true }) operatorName: string;
  @Column() action: string;          // create / update / delete / etc
  @Column({ nullable: true }) module: string;
  @Column({ nullable: true }) targetId: number;
  @Column({ type: 'json', nullable: true }) detail: object;
  @Column({ nullable: true }) ip: string;
  @CreateDateColumn() createdAt: Date;
}
```

## 3. API 设计规范

### 3.1 通用约定

```
基础路径: /api/admin/{module}
统一响应: { code: 0, data: {...}, message: "success" }
分页响应: { code: 0, data: { list: [...], total, page, pageSize } }
错误响应: { code: 40001, data: null, message: "参数错误" }
```

### 3.2 认证与权限

```
JWT Header: { alg: "RS256" }
JWT Payload: { userId, role, permissions[], exp }
Token 有效期: AccessToken 7天, RefreshToken 30天
权限校验: @Permission('user:list') decorator
```

### 3.3 MVP 接口清单

**认证模块**
- `POST /api/admin/auth/login` — 登录
- `POST /api/admin/auth/logout` — 退出
- `GET /api/admin/auth/profile` — 当前用户信息
- `PUT /api/admin/auth/password` — 修改密码

**管理员管理**
- `GET /api/admin/admin-user/list` — 管理员列表
- `POST /api/admin/admin-user/create` — 新增管理员
- `PUT /api/admin/admin-user/update` — 编辑管理员
- `PUT /api/admin/admin-user/status` — 启用/禁用
- `DELETE /api/admin/admin-user/delete` — 删除管理员

**角色权限**
- `GET /api/admin/role/list` — 角色列表
- `POST /api/admin/role/create` — 新增角色
- `PUT /api/admin/role/update` — 编辑角色
- `DELETE /api/admin/role/delete` — 删除角色
- `PUT /api/admin/role/permissions` — 分配权限

**C端用户**
- `GET /api/admin/user/list` — 用户列表
- `GET /api/admin/user/detail` — 用户详情
- `PUT /api/admin/user/status` — 禁用/解禁
- `GET /api/admin/user/stats` — 用户统计

**商家审核**
- `GET /api/admin/merchant/review-list` — 审核列表
- `GET /api/admin/merchant/review-detail` — 审核详情
- `POST /api/admin/merchant/approve` — 审核通过
- `POST /api/admin/merchant/reject` — 审核驳回
- `GET /api/admin/merchant/list` — 商家列表
- `PUT /api/admin/merchant/status` — 变更商家状态

**订单管理**
- `GET /api/admin/order/list` — 订单列表
- `GET /api/admin/order/detail` — 订单详情
- `POST /api/admin/order/refund` — 退款处理
- `GET /api/admin/order/stats` — 订单统计

**内容审核**
- `GET /api/admin/content/list` — 内容列表
- `GET /api/admin/content/detail` — 内容详情
- `POST /api/admin/content/approve` — 审核通过
- `POST /api/admin/content/reject` — 审核驳回

**运营管理**
- `GET /api/admin/banner/list` — Banner列表
- `POST /api/admin/banner/create` — 新增Banner
- `PUT /api/admin/banner/update` — 编辑Banner
- `DELETE /api/admin/banner/delete` — 删除Banner
- `PUT /api/admin/banner/status` — 上架/下架

**举报管理**
- `GET /api/admin/report/list` — 举报列表
- `POST /api/admin/report/handle` — 处理举报
- `POST /api/admin/report/ignore` — 忽略举报

**操作日志**
- `GET /api/admin/log/list` — 日志列表
- `GET /api/admin/log/detail` — 日志详情

**仪表盘**
- `GET /api/admin/dashboard/stats` — 基础统计数据
- `GET /api/admin/dashboard/recent-orders` — 最近订单
- `GET /api/admin/dashboard/pending-counts` — 待办计数

## 4. Web 管理界面布局

### 4.1 整体布局

继承 Ant Design Pro 经典侧边栏布局：

```
┌──────────────────────────────────────────────┐
│  Logo    导航标签  [搜索]  [通知]  [头像▼]    │  顶栏
├──────┬───────────────────────────────────────┤
│      │                                       │
│  仪表盘  │  Breadcrumb > 用户管理 > 列表      │
│  ────  │  卡片统计                           │
│  用户管理  │  ┌─ 筛选栏 ─────────────────┐   │
│  │ 列表  │  │ [搜索框] [状态选择] [按钮] │   │
│  │ 详情  │  └────────────────────────────┘   │
│  ────  │  ┌─ 数据表格 ─────────────────┐   │
│  商家管理  │  │ 头像 昵称 手机 状态 操作│   │
│  │ 审核  │  │ ...                      │   │
│  │ 列表  │  └────────────────────────────┘   │
│  ────  │            [分页]                    │
│  订单管理                                     │
│  内容管理                                     │
│  运营管理                                     │
│  系统设置                                     │
│      │                                       │
└──────┴───────────────────────────────────────┘
```

### 4.2 MVP 页面清单

| # | 页面 | 路由 | 说明 |
|---|------|------|------|
| 1 | 登录页 | /login | 账号+密码+验证码 |
| 2 | 仪表盘 | /dashboard | 核心指标卡片+待办+图表 |
| 3 | 管理员列表 | /system/admin-user | 管理员CRUD+状态 |
| 4 | 角色列表 | /system/role | 角色CRUD+权限树 |
| 5 | 用户列表 | /user/list | C端用户查询+禁用 |
| 6 | 用户详情 | /user/detail/:id | 用户信息+订单历史 |
| 7 | 商家审核 | /merchant/review | 待审/已审列表 |
| 8 | 审核详情 | /merchant/review/:id | 资质查看+通过/驳回 |
| 9 | 商家列表 | /merchant/list | 商家管理+状态 |
| 10 | 订单列表 | /order/list | 多维度筛选+详情 |
| 11 | 订单详情 | /order/detail/:id | 完整订单信息 |
| 12 | 内容审核 | /content/review | 游记列表+审核操作 |
| 13 | Banner管理 | /operation/banner | Banner CRUD+排序 |
| 14 | 举报管理 | /content/report | 举报列表+处理 |
| 15 | 操作日志 | /system/log | 日志查询+详情 |

## 5. 小程序端规划（管理员端）

### 5.1 页面清单

| # | 页面 | 说明 |
|---|------|------|
| 1 | 待办首页 | 聚合各类待办事项 + 角标计数 |
| 2 | 审核列表 | 商家入驻/内容审核列表 |
| 3 | 审核操作页 | 查看详情 + 通过/驳回 |
| 4 | 订单列表 | 按模块Tab切换查看 |
| 5 | 订单详情 | 订单完整信息 |
| 6 | 个人中心 | 个人信息 + 设置 + 退出 |

### 5.2 小程序定位

- **补充角色**：移动端便捷审批/查看，不做完整管理
- **核心场景**：待办通知 → 快速审核、订单异常提醒、消息推送
- **不包含**：系统设置、数据报表、复杂表单编辑

## 6. 安全设计

| 维度 | 措施 |
|------|------|
| 认证安全 | JWT RS256 签名，Access/Refresh Token 双Token机制 |
| 权限控制 | RBAC 模型，接口级 @Permission 装饰器校验 |
| 密码存储 | bcrypt 哈希，cost=12 |
| 传输安全 | 全站 HTTPS (TLS 1.3)，敏感信息 POST 传输 |
| 防注入 | TypeORM 参数化查询，禁止 SQL 拼接 |
| XSS 防护 | 前端 DOMPurify 转义，后端 Content-Security-Policy |
| 频率限制 | Redis 计数器，每接口每IP ≤ 10次/秒 |
| 日志审计 | 所有管理操作记录 operation_log，不可删除 |

## 7. 非功能需求

| 指标 | 要求 |
|------|------|
| API 响应时间 | 95% ≤ 500ms |
| 页面加载 | ≤ 2s (4G网络) |
| 并发用户 | 支持 1000 管理员并发 |
| 系统可用性 | SLA ≥ 99.5% |
| 错误处理 | 404/500 友好页面，loading 状态 |
| 防抖处理 | 按钮点击 150ms 防重复 |

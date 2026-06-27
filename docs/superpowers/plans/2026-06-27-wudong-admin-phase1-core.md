# 乌东文旅管理后台 Phase 1 — 核心框架 + 认证 + RBAC

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 搭建 monorepo 项目骨架，实现平台管理员后台的核心框架（认证、RBAC 权限、操作日志），跑通 Web 登录 → 角色管理 → 管理员管理的完整链路。

**Architecture:** pnpm workspace monorepo，4个 packages（api/web/miniapp/shared）。API 基于 Midway.js + TypeORM + MySQL，Web 基于 React 18 + Ant Design 5，小程序微信原生，shared 共享类型/常量。

**Tech Stack:** Midway.js v3, React 18, Ant Design 5, TypeORM, MySQL 8, Redis 7, pnpm workspace, TypeScript, WeChat Mini Program

## Global Constraints

- 严格遵循设计文档中的实体定义和 API 规范
- 所有 API 统一前缀 `/api/admin/`
- 统一响应格式 `{ code: 0, data, message }`
- 分页响应格式 `{ code: 0, data: { list, total, page, pageSize } }`
- JWT RS256 签名，AccessToken 7天，RefreshToken 30天
- 密码使用 bcrypt (cost=12) 哈希存储
- 所有管理操作记录 operation_log
- 每个文件职责单一，避免大文件
- TypeScript 严格模式

---

## Task 1: 创建 Monorepo 项目结构

**Files:**
- Create: `~/Desktop/wudong-admin/package.json`
- Create: `~/Desktop/wudong-admin/pnpm-workspace.yaml`
- Create: `~/Desktop/wudong-admin/tsconfig.base.json`
- Create: `~/Desktop/wudong-admin/.gitignore`
- Create: `~/Desktop/wudong-admin/.npmrc`

- [ ] **Step 1: 创建 package.json（根）**

```json
{
  "name": "wudong-admin",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev:api": "pnpm --filter @wudong/api dev",
    "dev:web": "pnpm --filter @wudong/web dev",
    "build:shared": "pnpm --filter @wudong/shared build",
    "build:api": "pnpm --filter @wudong/api build",
    "build:web": "pnpm --filter @wudong/web build",
    "build": "pnpm build:shared && pnpm build:api && pnpm build:web",
    "lint": "pnpm -r lint",
    "typecheck": "pnpm -r typecheck"
  },
  "engines": {
    "node": ">=18.0.0",
    "pnpm": ">=8.0.0"
  }
}
```

- [ ] **Step 2: 创建 pnpm-workspace.yaml**

```yaml
packages:
  - 'packages/*'
```

- [ ] **Step 3: 创建 tsconfig.base.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  }
}
```

- [ ] **Step 4: 创建 .gitignore**

```
node_modules/
dist/
.env
.env.local
*.log
.DS_Store
coverage/
.turbo/
```

- [ ] **Step 5: 创建 .npmrc**

```
shamefully-hoist=true
```

- [ ] **Step 6: 初始化 git 仓库**

```bash
cd ~/Desktop/wudong-admin
git init
git add -A
git commit -m "chore: initialize monorepo structure"

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
```

---

## Task 2: 创建 shared 共享包

**Files:**
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/index.ts`
- Create: `packages/shared/src/types/index.ts`
- Create: `packages/shared/src/types/user.ts`
- Create: `packages/shared/src/types/order.ts`
- Create: `packages/shared/src/types/merchant.ts`
- Create: `packages/shared/src/types/content.ts`
- Create: `packages/shared/src/types/auth.ts`
- Create: `packages/shared/src/constants/index.ts`
- Create: `packages/shared/src/constants/error-codes.ts`
- Create: `packages/shared/src/utils/index.ts`
- Create: `packages/shared/src/utils/response.ts`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "@wudong/shared",
  "version": "1.0.0",
  "private": true,
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.4.0"
  }
}
```

- [ ] **Step 2: 创建 tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: 创建 types/user.ts**

```typescript
// ===== 管理员 =====
export interface AdminUserDTO {
  id: number;
  username: string;
  realName: string | null;
  phone: string | null;
  roleId: number;
  roleName: string;
  status: number;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminUserCreateInput {
  username: string;
  password: string;
  realName?: string;
  phone?: string;
  roleId: number;
}

export interface AdminUserUpdateInput {
  id: number;
  realName?: string;
  phone?: string;
  roleId?: number;
}

// ===== 角色 =====
export interface RoleDTO {
  id: number;
  name: string;
  permissions: string[];
  status: number;
  description: string | null;
  createdAt: string;
}

export interface RoleCreateInput {
  name: string;
  permissions: string[];
  description?: string;
}

export interface RoleUpdateInput {
  id: number;
  name?: string;
  permissions?: string[];
  description?: string;
}

// ===== C端用户 =====
export interface PlatformUserDTO {
  id: number;
  nickname: string | null;
  avatar: string | null;
  phone: string | null;
  status: number;
  lastLoginAt: string | null;
  createdAt: string;
}

// ===== 商家 =====
export interface MerchantDTO {
  id: number;
  companyName: string | null;
  contactName: string | null;
  contactPhone: string | null;
  moduleType: string | null;
  status: number;
  auditStatus: number;
  createdAt: string;
}

export interface MerchantReviewDTO {
  id: number;
  merchantId: number;
  companyName: string;
  materials: object | null;
  status: number;
  reviewBy: string | null;
  reviewOpinion: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

// ===== 订单 =====
export interface AdminOrderDTO {
  id: number;
  orderNo: string;
  moduleCode: string;
  moduleName: string | null;
  amount: number;
  userId: number | null;
  userName: string | null;
  merchantId: number | null;
  merchantName: string | null;
  status: number;
  paidAt: string | null;
  remark: string | null;
  createdAt: string;
}

// ===== 内容举报 =====
export interface ContentReportDTO {
  id: number;
  reportType: string;
  targetId: number;
  reporterId: number | null;
  reporterName: string | null;
  reason: string;
  status: number;
  handledBy: string | null;
  handledAt: string | null;
  createdAt: string;
}

// ===== Banner =====
export interface BannerDTO {
  id: number;
  title: string;
  imageUrl: string;
  linkUrl: string | null;
  sort: number;
  status: number;
  createdAt: string;
}

// ===== 操作日志 =====
export interface OperationLogDTO {
  id: number;
  operatorId: number;
  operatorName: string | null;
  action: string;
  module: string | null;
  targetId: number | null;
  detail: object | null;
  ip: string | null;
  createdAt: string;
}

// ===== 通用 =====
export interface PaginatedResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiResponse<T = unknown> {
  code: number;
  data: T;
  message: string;
}
```

- [ ] **Step 4: 创建 types/auth.ts**

```typescript
export interface LoginInput {
  username: string;
  password: string;
  captcha?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface JwtPayload {
  userId: number;
  username: string;
  roleId: number;
  permissions: string[];
}

export interface ProfileDTO {
  id: number;
  username: string;
  realName: string | null;
  roleName: string;
  permissions: string[];
}
```

- [ ] **Step 5: 创建 types/merchant.ts, types/order.ts, types/content.ts** (空的 re-export 或从 index 引用)

Create `types/merchant.ts`:
```typescript
export interface MerchantStatsDTO {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}
```

Create `types/order.ts`:
```typescript
export interface OrderStatsDTO {
  totalOrders: number;
  totalAmount: number;
  pendingOrders: number;
  refundOrders: number;
}
```

Create `types/content.ts`:
```typescript
export interface ContentItemDTO {
  id: number;
  title: string;
  authorName: string;
  contentType: string;
  status: number;
  createdAt: string;
}
```

- [ ] **Step 6: 创建 constants/index.ts**

```typescript
export * from './error-codes';

export const ORDER_STATUS = {
  PENDING_PAYMENT: 0,
  PAID: 1,
  CONFIRMED: 2,
  COMPLETED: 3,
  REFUNDING: 4,
  REFUNDED: 5,
  CANCELLED: -1,
} as const;

export const AUDIT_STATUS = {
  PENDING: 0,
  APPROVED: 1,
  REJECTED: 2,
} as const;

export const CONTENT_STATUS = {
  PENDING: 0,
  APPROVED: 1,
  REJECTED: 2,
} as const;

export const REPORT_STATUS = {
  PENDING: 0,
  HANDLED: 1,
  IGNORED: 2,
} as const;

export const MODULE_CODES = {
  CLOTHING: 'clothing',
  FOOD: 'food',
  STAY: 'stay',
  TRAVEL: 'travel',
} as const;

export const PERMISSIONS = {
  DASHBOARD: 'dashboard',
  USER_LIST: 'user:list',
  USER_EDIT: 'user:edit',
  MERCHANT_LIST: 'merchant:list',
  MERCHANT_REVIEW: 'merchant:review',
  ORDER_LIST: 'order:list',
  ORDER_REFUND: 'order:refund',
  CONTENT_REVIEW: 'content:review',
  CONTENT_REPORT: 'content:report',
  BANNER: 'banner',
  ADMIN_USER: 'admin:user',
  ROLE: 'role',
  LOG: 'log',
} as const;
```

- [ ] **Step 7: 创建 constants/error-codes.ts**

```typescript
export const ErrorCodes = {
  SUCCESS: 0,
  // 通用 (40000-40099)
  BAD_REQUEST: 40000,
  UNAUTHORIZED: 40001,
  FORBIDDEN: 40003,
  NOT_FOUND: 40004,
  METHOD_NOT_ALLOWED: 40005,
  VALIDATION_ERROR: 40006,
  // 认证 (40100-40199)
  INVALID_CREDENTIALS: 40100,
  TOKEN_EXPIRED: 40101,
  TOKEN_INVALID: 40102,
  CAPTCHA_ERROR: 40103,
  // 业务 (40200-40299)
  DUPLICATE_USERNAME: 40200,
  USER_DISABLED: 40201,
  ROLE_IN_USE: 40202,
  MERCHANT_NOT_FOUND: 40210,
  ORDER_NOT_FOUND: 40220,
  // 权限 (40300-40399)
  PERMISSION_DENIED: 40300,
  // 系统 (50000-50099)
  INTERNAL_ERROR: 50000,
  DB_ERROR: 50001,
  REDIS_ERROR: 50002,
} as const;

export const ErrorMessages: Record<number, string> = {
  [ErrorCodes.SUCCESS]: 'success',
  [ErrorCodes.BAD_REQUEST]: '请求参数错误',
  [ErrorCodes.UNAUTHORIZED]: '未登录',
  [ErrorCodes.FORBIDDEN]: '无权限访问',
  [ErrorCodes.NOT_FOUND]: '资源不存在',
  [ErrorCodes.VALIDATION_ERROR]: '参数校验失败',
  [ErrorCodes.INVALID_CREDENTIALS]: '用户名或密码错误',
  [ErrorCodes.TOKEN_EXPIRED]: '登录已过期，请重新登录',
  [ErrorCodes.TOKEN_INVALID]: '无效的登录凭证',
  [ErrorCodes.DUPLICATE_USERNAME]: '用户名已存在',
  [ErrorCodes.USER_DISABLED]: '账号已被禁用',
  [ErrorCodes.ROLE_IN_USE]: '该角色下存在管理员，无法删除',
  [ErrorCodes.PERMISSION_DENIED]: '权限不足',
  [ErrorCodes.INTERNAL_ERROR]: '服务器内部错误',
};
```

- [ ] **Step 8: 创建 utils/response.ts**

```typescript
import { ErrorCodes, ErrorMessages } from '../constants/error-codes';

export function success<T = unknown>(data: T, message = 'success') {
  return { code: ErrorCodes.SUCCESS, data, message };
}

export function paginated<T>(
  list: T[],
  total: number,
  page: number,
  pageSize: number,
) {
  return success({ list, total, page, pageSize });
}

export function error(code: number, message?: string) {
  return { code, data: null, message: message || ErrorMessages[code] || '未知错误' };
}
```

- [ ] **Step 9: 创建 utils/index.ts**

```typescript
export * from './response';
```

- [ ] **Step 10: 创建 src/index.ts**

```typescript
export * from './types';
export * from './constants';
export * from './utils';
```

- [ ] **Step 11: 构建 shared 包**

```bash
cd ~/Desktop/wudong-admin/packages/shared
pnpm install
pnpm build
```

- [ ] **Step 12: Commit**

```bash
cd ~/Desktop/wudong-admin
git add packages/shared/
git commit -m "feat(shared): add shared types, constants, and utilities

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 3: 创建 api 包 — Midway.js 骨架

**Files:**
- Create: `packages/api/package.json`
- Create: `packages/api/tsconfig.json`
- Create: `packages/api/src/configuration.ts`
- Create: `packages/api/src/global.ts`
- Create: `packages/api/src/config/config.default.ts`
- Create: `packages/api/src/config/config.local.ts`
- Create: `packages/api/src/interface.ts`
- Create: `packages/api/src/controller/home.controller.ts`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "@wudong/api",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "cross-env NODE_ENV=local midway-bin dev --ts",
    "build": "midway-bin build",
    "start": "node dist/bootstrap.js",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@midwayjs/core": "^3.16.0",
    "@midwayjs/web": "^3.16.0",
    "@midwayjs/typeorm": "^3.16.0",
    "@midwayjs/jwt": "^3.16.0",
    "@midwayjs/validate": "^3.16.0",
    "@midwayjs/captcha": "^3.16.0",
    "typeorm": "^0.3.20",
    "mysql2": "^3.9.0",
    "ioredis": "^5.4.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "@wudong/shared": "workspace:*"
  },
  "devDependencies": {
    "@midwayjs/cli": "^1.4.0",
    "@types/bcryptjs": "^2.4.6",
    "@types/jsonwebtoken": "^9.0.6",
    "@types/node": "^20.11.0",
    "cross-env": "^7.0.3",
    "typescript": "^5.4.0"
  }
}
```

- [ ] **Step 2: 创建 tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "noEmitOnError": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: 创建 src/configuration.ts**

```typescript
import { Configuration, App } from '@midwayjs/core';
import * as koa from '@midwayjs/koa';
import * as orm from '@midwayjs/typeorm';
import * as jwt from '@midwayjs/jwt';
import * as validate from '@midwayjs/validate';
import * as captcha from '@midwayjs/captcha';
import { join } from 'path';

@Configuration({
  imports: [koa, orm, jwt, validate, captcha],
  importConfigs: [join(__dirname, './config')],
})
export class ContainerConfiguration {
  @App()
  app: koa.Application;

  async onReady() {
    // 后续中间件注册在 onReady 中
  }
}
```

- [ ] **Step 4: 创建 src/interface.ts**

```typescript
export interface ApiResponse<T = unknown> {
  code: number;
  data: T;
  message: string;
}
```

- [ ] **Step 5: 创建 src/config/config.default.ts**

```typescript
import { MidwayConfig } from '@midwayjs/core';

export default (): MidwayConfig => {
  return {
    keys: 'wudong-admin-secret-key-2026',
    koa: {
      port: 7001,
      globalPrefix: '/api/admin',
    },
    typeorm: {
      dataSource: {
        default: {
          type: 'mysql',
          host: process.env.MYSQL_HOST || '127.0.0.1',
          port: parseInt(process.env.MYSQL_PORT || '3306'),
          username: process.env.MYSQL_USER || 'root',
          password: process.env.MYSQL_PASSWORD || '',
          database: process.env.MYSQL_DB || 'wudong_admin',
          synchronize: true,
          logging: false,
          entities: ['**/entity/*.entity{.ts,.js}'],
        },
      },
    },
    jwt: {
      secret: process.env.JWT_SECRET || 'wudong-jwt-secret',
      expiresIn: '7d',
    },
    redis: {
      clients: {
        default: {
          host: process.env.REDIS_HOST || '127.0.0.1',
          port: parseInt(process.env.REDIS_PORT || '6379'),
          password: process.env.REDIS_PASSWORD || '',
          db: 0,
        },
      },
    },
  };
};
```

- [ ] **Step 6: 创建 src/config/config.local.ts**

```typescript
import { MidwayConfig } from '@midwayjs/core';

export default (): MidwayConfig => {
  return {
    typeorm: {
      dataSource: {
        default: {
          // local 环境下打印 SQL
          logging: true,
        },
      },
    },
  };
};
```

- [ ] **Step 7: 创建 src/controller/home.controller.ts**

```typescript
import { Controller, Get } from '@midwayjs/core';

@Controller('/')
export class HomeController {
  @Get('/health')
  async health(): Promise<{ status: string; timestamp: string }> {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
```

- [ ] **Step 8: 创建 src/global.ts** (响应拦截器)

```typescript
import { Middleware, IMiddleware, Inject } from '@midwayjs/core';
import { Context, NextFunction } from '@midwayjs/koa';

@Middleware()
export class ResponseMiddleware implements IMiddleware<Context, NextFunction> {
  resolve() {
    return async (ctx: Context, next: NextFunction) => {
      try {
        await next();
        // 已格式化的响应不再处理
        if (ctx.body && typeof ctx.body === 'object' && 'code' in ctx.body) {
          return;
        }
        // 其他响应包装为成功
        ctx.body = { code: 0, data: ctx.body, message: 'success' };
      } catch (err: any) {
        ctx.status = err.status || 500;
        ctx.body = {
          code: err.code || 50000,
          data: null,
          message: err.message || '服务器内部错误',
        };
      }
    };
  }

  static getName(): string {
    return 'response';
  }
}
```

- [ ] **Step 9: 创建 entity 目录**

```bash
mkdir -p ~/Desktop/wudong-admin/packages/api/src/entity
mkdir -p ~/Desktop/wudong-admin/packages/api/src/controller
mkdir -p ~/Desktop/wudong-admin/packages/api/src/service
mkdir -p ~/Desktop/wudong-admin/packages/api/src/middleware
```

- [ ] **Step 10: 安装依赖并验证启动**

```bash
cd ~/Desktop/wudong-admin
pnpm install
cd packages/api
# 编译检查
npx tsc --noEmit
```

- [ ] **Step 11: Commit**

```bash
cd ~/Desktop/wudong-admin
git add packages/api/
git commit -m "feat(api): initialize Midway.js scaffold with DB, JWT, Redis

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 4: 创建数据库 Entity（Phase 1 核心表）

**Files:**
- Create: `packages/api/src/entity/AdminUser.entity.ts`
- Create: `packages/api/src/entity/AdminRole.entity.ts`
- Create: `packages/api/src/entity/PlatformUser.entity.ts`
- Create: `packages/api/src/entity/Merchant.entity.ts`
- Create: `packages/api/src/entity/MerchantReview.entity.ts`
- Create: `packages/api/src/entity/AdminOrder.entity.ts`
- Create: `packages/api/src/entity/ContentReport.entity.ts`
- Create: `packages/api/src/entity/OperationLog.entity.ts`

- [ ] **Step 1: 创建 AdminUser.entity.ts**

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne,
  CreateDateColumn, UpdateDateColumn, JoinColumn,
} from 'typeorm';
import { AdminRole } from './AdminRole.entity';

@Entity('admin_user')
export class AdminUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  username: string;

  @Column({ length: 255, select: false })
  password: string;

  @Column({ name: 'real_name', nullable: true, length: 50 })
  realName: string | null;

  @Column({ nullable: true, length: 20 })
  phone: string | null;

  @Column({ name: 'role_id', nullable: true })
  roleId: number | null;

  @ManyToOne(() => AdminRole)
  @JoinColumn({ name: 'role_id' })
  role: AdminRole | null;

  @Column({ default: 1 })
  status: number;

  @Column({ name: 'last_login_at', nullable: true })
  lastLoginAt: Date | null;

  @Column({ name: 'last_login_ip', nullable: true, length: 50 })
  lastLoginIp: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

- [ ] **Step 2: 创建 AdminRole.entity.ts**

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('admin_role')
export class AdminRole {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  name: string;

  @Column({ type: 'json', nullable: true })
  permissions: string[];

  @Column({ default: 1 })
  status: number;

  @Column({ nullable: true, length: 255 })
  description: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

- [ ] **Step 3: 创建 PlatformUser.entity.ts**

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('platform_user')
export class PlatformUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true, length: 100 })
  nickname: string | null;

  @Column({ nullable: true, length: 255 })
  avatar: string | null;

  @Column({ nullable: true, length: 20 })
  phone: string | null;

  @Column({ default: 1 })
  status: number;

  @Column({ name: 'last_login_at', nullable: true })
  lastLoginAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

- [ ] **Step 4: 创建 Merchant.entity.ts**

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('merchant')
export class Merchant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'company_name', nullable: true, length: 200 })
  companyName: string | null;

  @Column({ name: 'contact_name', nullable: true, length: 50 })
  contactName: string | null;

  @Column({ name: 'contact_phone', nullable: true, length: 20 })
  contactPhone: string | null;

  @Column({ name: 'module_type', nullable: true, length: 50 })
  moduleType: string | null;

  @Column({ default: 1 })
  status: number;

  @Column({ name: 'audit_status', default: 0 })
  auditStatus: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

- [ ] **Step 5: 创建 MerchantReview.entity.ts**

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne,
  CreateDateColumn, JoinColumn,
} from 'typeorm';
import { Merchant } from './Merchant.entity';

@Entity('merchant_review')
export class MerchantReview {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'merchant_id' })
  merchantId: number;

  @ManyToOne(() => Merchant)
  @JoinColumn({ name: 'merchant_id' })
  merchant: Merchant;

  @Column({ type: 'json', nullable: true })
  materials: object | null;

  @Column({ default: 0 })
  status: number;

  @Column({ name: 'review_by', nullable: true, length: 50 })
  reviewBy: string | null;

  @Column({ name: 'review_opinion', nullable: true, length: 500 })
  reviewOpinion: string | null;

  @Column({ name: 'reviewed_at', nullable: true })
  reviewedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

- [ ] **Step 6: 创建 AdminOrder.entity.ts**

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('admin_order')
export class AdminOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'order_no', unique: true, length: 50 })
  orderNo: string;

  @Column({ name: 'module_code', length: 50 })
  moduleCode: string;

  @Column({ name: 'module_name', nullable: true, length: 50 })
  moduleName: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ name: 'user_id', nullable: true })
  userId: number | null;

  @Column({ name: 'user_name', nullable: true, length: 100 })
  userName: string | null;

  @Column({ name: 'merchant_id', nullable: true })
  merchantId: number | null;

  @Column({ name: 'merchant_name', nullable: true, length: 200 })
  merchantName: string | null;

  @Column({ default: 0 })
  status: number;

  @Column({ name: 'paid_at', nullable: true })
  paidAt: Date | null;

  @Column({ nullable: true, length: 500 })
  remark: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

- [ ] **Step 7: 创建 ContentReport.entity.ts**

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('content_report')
export class ContentReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'report_type', length: 50 })
  reportType: string;

  @Column({ name: 'target_id' })
  targetId: number;

  @Column({ name: 'reporter_id', nullable: true })
  reporterId: number | null;

  @Column({ name: 'reporter_name', nullable: true, length: 100 })
  reporterName: string | null;

  @Column({ length: 500 })
  reason: string;

  @Column({ default: 0 })
  status: number;

  @Column({ name: 'handled_by', nullable: true, length: 50 })
  handledBy: string | null;

  @Column({ name: 'handled_at', nullable: true })
  handledAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

- [ ] **Step 8: 创建 OperationLog.entity.ts**

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
} from 'typeorm';

@Entity('operation_log')
export class OperationLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'operator_id' })
  operatorId: number;

  @Column({ name: 'operator_name', nullable: true, length: 50 })
  operatorName: string | null;

  @Column({ length: 50 })
  action: string;

  @Column({ nullable: true, length: 50 })
  module: string | null;

  @Column({ name: 'target_id', nullable: true })
  targetId: number | null;

  @Column({ type: 'json', nullable: true })
  detail: object | null;

  @Column({ nullable: true, length: 50 })
  ip: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

- [ ] **Step 9: TypeScript 编译验证**

```bash
cd ~/Desktop/wudong-admin
pnpm install
pnpm build:shared
cd packages/api
npx tsc --noEmit
```

- [ ] **Step 10: Commit**

```bash
cd ~/Desktop/wudong-admin
git add packages/api/src/entity/
git commit -m "feat(api): add all MVP entity models (8 tables)

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 5: 认证系统 — API 层（登录/登出/Token 刷新）

**Files:**
- Create: `packages/api/src/service/AuthService.ts`
- Create: `packages/api/src/controller/AuthController.ts`
- Create: `packages/api/src/middleware/AuthMiddleware.ts`
- Modify: `packages/api/src/configuration.ts`

- [ ] **Step 1: 创建 AuthService.ts**

```typescript
import { Provide, Inject, Scope, ScopeEnum } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { AdminUser } from '../entity/AdminUser.entity';
import { AdminRole } from '../entity/AdminRole.entity';
import { ErrorCodes, LoginInput, LoginResponse, JwtPayload, ProfileDTO } from '@wudong/shared';

@Provide()
@Scope(ScopeEnum.Singleton)
export class AuthService {
  @InjectEntityModel(AdminUser)
  private adminUserRepo: Repository<AdminUser>;

  @InjectEntityModel(AdminRole)
  private adminRoleRepo: Repository<AdminRole>;

  private readonly jwtSecret = process.env.JWT_SECRET || 'wudong-jwt-secret';
  private readonly accessExpire = '7d';
  private readonly refreshExpire = '30d';

  async login(input: LoginInput): Promise<LoginResponse> {
    const user = await this.adminUserRepo.findOne({
      where: { username: input.username },
      relations: ['role'],
      select: ['id', 'username', 'password', 'status', 'roleId', 'realName'],
    });

    if (!user) {
      throw { code: ErrorCodes.INVALID_CREDENTIALS, message: '用户名或密码错误' };
    }
    if (user.status === 0) {
      throw { code: ErrorCodes.USER_DISABLED, message: '账号已被禁用' };
    }

    const valid = await bcrypt.compare(input.password, user.password);
    if (!valid) {
      throw { code: ErrorCodes.INVALID_CREDENTIALS, message: '用户名或密码错误' };
    }

    const permissions = user.role?.permissions || [];
    const payload: JwtPayload = {
      userId: user.id,
      username: user.username,
      roleId: user.roleId || 0,
      permissions,
    };

    const accessToken = jwt.sign(payload, this.jwtSecret, { expiresIn: this.accessExpire });
    const refreshToken = jwt.sign(
      { userId: user.id, type: 'refresh' },
      this.jwtSecret,
      { expiresIn: this.refreshExpire },
    );

    // 更新最后登录
    // (实际 IP 由 controller 注入)
    await this.adminUserRepo.update(user.id, {
      lastLoginAt: new Date(),
    });

    return { accessToken, refreshToken, expiresIn: 7 * 24 * 3600 };
  }

  async refresh(token: string): Promise<LoginResponse> {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as any;
      if (decoded.type !== 'refresh') {
        throw new Error('invalid token type');
      }

      const user = await this.adminUserRepo.findOne({
        where: { id: decoded.userId },
        relations: ['role'],
      });

      if (!user || user.status === 0) {
        throw new Error('user disabled');
      }

      const permissions = user.role?.permissions || [];
      const payload: JwtPayload = {
        userId: user.id,
        username: user.username,
        roleId: user.roleId || 0,
        permissions,
      };

      const accessToken = jwt.sign(payload, this.jwtSecret, { expiresIn: this.accessExpire });
      const refreshToken = jwt.sign(
        { userId: user.id, type: 'refresh' },
        this.jwtSecret,
        { expiresIn: this.refreshExpire },
      );

      return { accessToken, refreshToken, expiresIn: 7 * 24 * 3600 };
    } catch {
      throw { code: ErrorCodes.TOKEN_INVALID, message: 'Token 无效或已过期' };
    }
  }

  async getProfile(userId: number): Promise<ProfileDTO> {
    const user = await this.adminUserRepo.findOne({
      where: { id: userId },
      relations: ['role'],
    });
    if (!user) {
      throw { code: ErrorCodes.NOT_FOUND, message: '用户不存在' };
    }
    return {
      id: user.id,
      username: user.username,
      realName: user.realName,
      roleName: user.role?.name || '',
      permissions: user.role?.permissions || [],
    };
  }
}
```

- [ ] **Step 2: 创建 AuthController.ts**

```typescript
import { Controller, Post, Get, Put, Body, Inject, Headers } from '@midwayjs/core';
import { Context } from '@midwayjs/koa';
import { AuthService } from '../service/AuthService';
import { success, error, ErrorCodes, LoginInput } from '@wudong/shared';

@Controller('/auth')
export class AuthController {
  @Inject()
  authService: AuthService;

  @Inject()
  ctx: Context;

  @Post('/login')
  async login(@Body() body: LoginInput) {
    try {
      const result = await this.authService.login(body);
      return success(result);
    } catch (err: any) {
      return error(err.code || ErrorCodes.INVALID_CREDENTIALS, err.message);
    }
  }

  @Post('/refresh')
  async refresh(@Body('refreshToken') refreshToken: string) {
    try {
      const result = await this.authService.refresh(refreshToken);
      return success(result);
    } catch (err: any) {
      return error(err.code || ErrorCodes.TOKEN_INVALID, err.message);
    }
  }

  @Get('/profile')
  async profile() {
    const userId = this.ctx.state.user?.userId;
    if (!userId) {
      return error(ErrorCodes.UNAUTHORIZED);
    }
    const profile = await this.authService.getProfile(userId);
    return success(profile);
  }

  @Post('/logout')
  async logout() {
    // 无状态 JWT，客户端清除 token 即可
    return success(null);
  }
}
```

- [ ] **Step 3: 创建 AuthMiddleware.ts**

```typescript
import { Middleware, IMiddleware } from '@midwayjs/core';
import { Context, NextFunction } from '@midwayjs/koa';
import * as jwt from 'jsonwebtoken';
import { JwtPayload } from '@wudong/shared';

@Middleware()
export class AuthMiddleware implements IMiddleware<Context, NextFunction> {
  resolve() {
    return async (ctx: Context, next: NextFunction) => {
      const url = ctx.path;

      // 白名单 — 无需登录的路径
      const publicPaths = [
        '/api/admin/auth/login',
        '/api/admin/auth/refresh',
        '/api/admin/health',
      ];
      if (publicPaths.some(p => url.startsWith(p))) {
        await next();
        return;
      }

      const authHeader = ctx.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        ctx.status = 401;
        ctx.body = { code: 401, data: null, message: '未登录' };
        return;
      }

      const token = authHeader.slice(7);
      try {
        const secret = process.env.JWT_SECRET || 'wudong-jwt-secret';
        const decoded = jwt.verify(token, secret) as JwtPayload;
        ctx.state.user = decoded;
        await next();
      } catch (err: any) {
        ctx.status = 401;
        const message = err.name === 'TokenExpiredError' ? '登录已过期' : '无效的登录凭证';
        ctx.body = { code: 401, data: null, message };
      }
    };
  }

  static getName(): string {
    return 'auth';
  }

  // 匹配 /api/admin/ 下的请求
  match(ctx: Context): boolean {
    return ctx.path.startsWith('/api/admin/');
  }
}
```

- [ ] **Step 4: 更新 configuration.ts 注册中间件**

```typescript
import { Configuration, App, ILifeCycle } from '@midwayjs/core';
import * as koa from '@midwayjs/koa';
import * as orm from '@midwayjs/typeorm';
import * as jwt from '@midwayjs/jwt';
import * as validate from '@midwayjs/validate';
import * as captcha from '@midwayjs/captcha';
import { join } from 'path';
import { ResponseMiddleware } from './global';
import { AuthMiddleware } from './middleware/AuthMiddleware';

@Configuration({
  imports: [koa, orm, jwt, validate, captcha],
  importConfigs: [join(__dirname, './config')],
})
export class ContainerConfiguration implements ILifeCycle {
  @App()
  app: koa.Application;

  async onReady() {
    this.app.useMiddleware([ResponseMiddleware, AuthMiddleware]);
  }
}
```

- [ ] **Step 5: 创建 seed 脚本 — 初始化管理员和角色**

Create `packages/api/src/seed.ts`:
```typescript
// 手动 seed 脚本，用于首次启动创建默认管理员
// 执行: npx ts-node src/seed.ts
import { AppDataSource } from './data-source';
import { AdminRole } from './entity/AdminRole.entity';
import { AdminUser } from './entity/AdminUser.entity';
import * as bcrypt from 'bcryptjs';
import { PERMISSIONS } from '@wudong/shared';

const allPermissions = Object.values(PERMISSIONS);

async function seed() {
  await AppDataSource.initialize();

  const roleRepo = AppDataSource.getRepository(AdminRole);
  const userRepo = AppDataSource.getRepository(AdminUser);

  // 创建超级管理员角色
  const existingRole = await roleRepo.findOneBy({ name: '超级管理员' });
  if (!existingRole) {
    const adminRole = roleRepo.create({
      name: '超级管理员',
      permissions: allPermissions,
      description: '系统超级管理员，拥有全部权限',
      status: 1,
    });
    await roleRepo.save(adminRole);

    // 创建默认管理员
    const hash = await bcrypt.hash('admin123', 12);
    const admin = userRepo.create({
      username: 'admin',
      password: hash,
      realName: '系统管理员',
      roleId: adminRole.id,
      status: 1,
    });
    await userRepo.save(admin);
    console.log('Default admin created: admin / admin123');
  } else {
    console.log('Admin role already exists, skipping seed');
  }

  await AppDataSource.destroy();
}

seed().catch(console.error);
```

- [ ] **Step 6: 编译验证**

```bash
cd ~/Desktop/wudong-admin
pnpm build:shared
cd packages/api
npx tsc --noEmit
```

- [ ] **Step 7: Commit**

```bash
git add packages/api/src/service/AuthService.ts
git add packages/api/src/controller/AuthController.ts
git add packages/api/src/middleware/AuthMiddleware.ts
git add packages/api/src/configuration.ts
git add packages/api/src/seed.ts
git commit -m "feat(api): implement auth system (login, JWT, middleware)

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 6: RBAC 权限系统 — API 层（角色 + 管理员 CRUD）

**Files:**
- Create: `packages/api/src/service/RoleService.ts`
- Create: `packages/api/src/service/AdminUserService.ts`
- Create: `packages/api/src/controller/RoleController.ts`
- Create: `packages/api/src/controller/AdminUserController.ts`
- Create: `packages/api/src/middleware/PermissionMiddleware.ts`

- [ ] **Step 1: 创建 PermissionMiddleware.ts**

```typescript
import { Middleware, IMiddleware } from '@midwayjs/core';
import { Context, NextFunction } from '@midwayjs/koa';

// 使用方式: 在 controller 方法上加 @Permission('user:list')
export function Permission(permission: string): MethodDecorator {
  return (target, key, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata('permission', permission, descriptor.value);
    return descriptor;
  };
}

@Middleware()
export class PermissionMiddleware implements IMiddleware<Context, NextFunction> {
  resolve() {
    return async (ctx: Context, next: NextFunction) => {
      const handler = ctx._routeInfo?.handler;
      if (!handler) {
        await next();
        return;
      }
      // 这个中间件在 AuthMiddleware 之后执行，ctx.state.user 已存在
      const requiredPermission: string = Reflect.getMetadata('permission', handler);
      if (!requiredPermission) {
        await next();
        return;
      }
      const user = ctx.state.user;
      if (!user || !user.permissions || !user.permissions.includes(requiredPermission)) {
        ctx.status = 403;
        ctx.body = { code: 403, data: null, message: '权限不足' };
        return;
      }
      await next();
    };
  }

  static getName(): string {
    return 'permission';
  }
}
```

- [ ] **Step 2: 创建 RoleService.ts**

```typescript
import { Provide, Scope, ScopeEnum } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { AdminRole } from '../entity/AdminRole.entity';
import { AdminUser } from '../entity/AdminUser.entity';
import { RoleDTO, RoleCreateInput, RoleUpdateInput, ErrorCodes } from '@wudong/shared';

@Provide()
@Scope(ScopeEnum.Singleton)
export class RoleService {
  @InjectEntityModel(AdminRole)
  private roleRepo: Repository<AdminRole>;

  @InjectEntityModel(AdminUser)
  private userRepo: Repository<AdminUser>;

  async list(page = 1, pageSize = 20): Promise<{ list: RoleDTO[]; total: number }> {
    const [roles, total] = await this.roleRepo.findAndCount({
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { createdAt: 'DESC' },
    });
    return {
      list: roles.map(r => this.toDTO(r)),
      total,
    };
  }

  async create(input: RoleCreateInput): Promise<RoleDTO> {
    const existing = await this.roleRepo.findOneBy({ name: input.name });
    if (existing) {
      throw { code: ErrorCodes.DUPLICATE_USERNAME, message: '角色名称已存在' };
    }
    const role = this.roleRepo.create({
      name: input.name,
      permissions: input.permissions,
      description: input.description || null,
    });
    const saved = await this.roleRepo.save(role);
    return this.toDTO(saved);
  }

  async update(input: RoleUpdateInput): Promise<RoleDTO> {
    const role = await this.roleRepo.findOneBy({ id: input.id });
    if (!role) {
      throw { code: ErrorCodes.NOT_FOUND, message: '角色不存在' };
    }
    if (input.name) role.name = input.name;
    if (input.permissions) role.permissions = input.permissions;
    if (input.description !== undefined) role.description = input.description;
    const saved = await this.roleRepo.save(role);
    return this.toDTO(saved);
  }

  async delete(id: number): Promise<void> {
    const userCount = await this.userRepo.countBy({ roleId: id });
    if (userCount > 0) {
      throw { code: ErrorCodes.ROLE_IN_USE, message: '该角色下存在管理员，无法删除' };
    }
    await this.roleRepo.delete(id);
  }

  private toDTO(role: AdminRole): RoleDTO {
    return {
      id: role.id,
      name: role.name,
      permissions: role.permissions || [],
      status: role.status,
      description: role.description,
      createdAt: role.createdAt.toISOString(),
    };
  }
}
```

- [ ] **Step 3: 创建 AdminUserService.ts**

```typescript
import { Provide, Scope, ScopeEnum, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { AdminUser } from '../entity/AdminUser.entity';
import { AdminRole } from '../entity/AdminRole.entity';
import { AdminUserDTO, AdminUserCreateInput, AdminUserUpdateInput, ErrorCodes } from '@wudong/shared';

@Provide()
@Scope(ScopeEnum.Singleton)
export class AdminUserService {
  @InjectEntityModel(AdminUser)
  private userRepo: Repository<AdminUser>;

  @InjectEntityModel(AdminRole)
  private roleRepo: Repository<AdminRole>;

  async list(page = 1, pageSize = 20): Promise<{ list: AdminUserDTO[]; total: number }> {
    const [users, total] = await this.userRepo.findAndCount({
      skip: (page - 1) * pageSize,
      take: pageSize,
      relations: ['role'],
      order: { createdAt: 'DESC' },
    });
    return {
      list: users.map(u => ({
        id: u.id,
        username: u.username,
        realName: u.realName,
        phone: u.phone,
        roleId: u.roleId || 0,
        roleName: u.role?.name || '',
        status: u.status,
        lastLoginAt: u.lastLoginAt?.toISOString() || null,
        createdAt: u.createdAt.toISOString(),
      })),
      total,
    };
  }

  async create(input: AdminUserCreateInput): Promise<AdminUserDTO> {
    const existing = await this.userRepo.findOneBy({ username: input.username });
    if (existing) {
      throw { code: ErrorCodes.DUPLICATE_USERNAME, message: '用户名已存在' };
    }
    const role = await this.roleRepo.findOneBy({ id: input.roleId });
    if (!role) {
      throw { code: ErrorCodes.NOT_FOUND, message: '角色不存在' };
    }
    const hash = await bcrypt.hash(input.password, 12);
    const user = this.userRepo.create({
      username: input.username,
      password: hash,
      realName: input.realName || null,
      phone: input.phone || null,
      roleId: input.roleId,
    });
    const saved = await this.userRepo.save(user);
    return {
      id: saved.id,
      username: saved.username,
      realName: saved.realName,
      phone: saved.phone,
      roleId: saved.roleId || 0,
      roleName: role.name,
      status: saved.status,
      lastLoginAt: null,
      createdAt: saved.createdAt.toISOString(),
    };
  }

  async update(input: AdminUserUpdateInput): Promise<void> {
    const user = await this.userRepo.findOneBy({ id: input.id });
    if (!user) {
      throw { code: ErrorCodes.NOT_FOUND, message: '管理员不存在' };
    }
    if (input.realName !== undefined) user.realName = input.realName;
    if (input.phone !== undefined) user.phone = input.phone;
    if (input.roleId !== undefined) user.roleId = input.roleId;
    await this.userRepo.save(user);
  }

  async toggleStatus(id: number): Promise<void> {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) {
      throw { code: ErrorCodes.NOT_FOUND, message: '管理员不存在' };
    }
    user.status = user.status === 1 ? 0 : 1;
    await this.userRepo.save(user);
  }

  async delete(id: number): Promise<void> {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) {
      throw { code: ErrorCodes.NOT_FOUND, message: '管理员不存在' };
    }
    await this.userRepo.delete(id);
  }
}
```

- [ ] **Step 4: 创建 RoleController.ts**

```typescript
import { Controller, Get, Post, Put, Delete, Body, Query, Inject } from '@midwayjs/core';
import { RoleService } from '../service/RoleService';
import { Permission } from '../middleware/PermissionMiddleware';
import { success, paginated, error, ErrorCodes, RoleCreateInput, RoleUpdateInput } from '@wudong/shared';

@Controller('/role')
export class RoleController {
  @Inject()
  roleService: RoleService;

  @Get('/list')
  @Permission('role')
  async list(@Query('page') page = 1, @Query('pageSize') pageSize = 20) {
    const result = await this.roleService.list(Number(page), Number(pageSize));
    return paginated(result.list, result.total, Number(page), Number(pageSize));
  }

  @Post('/create')
  @Permission('role')
  async create(@Body() body: RoleCreateInput) {
    try {
      const role = await this.roleService.create(body);
      return success(role);
    } catch (err: any) {
      return error(err.code || ErrorCodes.BAD_REQUEST, err.message);
    }
  }

  @Put('/update')
  @Permission('role')
  async update(@Body() body: RoleUpdateInput) {
    try {
      const role = await this.roleService.update(body);
      return success(role);
    } catch (err: any) {
      return error(err.code || ErrorCodes.NOT_FOUND, err.message);
    }
  }

  @Delete('/delete')
  @Permission('role')
  async delete(@Query('id') id: number) {
    try {
      await this.roleService.delete(Number(id));
      return success(null);
    } catch (err: any) {
      return error(err.code || ErrorCodes.BAD_REQUEST, err.message);
    }
  }
}
```

- [ ] **Step 5: 创建 AdminUserController.ts**

```typescript
import { Controller, Get, Post, Put, Delete, Body, Query, Inject } from '@midwayjs/core';
import { AdminUserService } from '../service/AdminUserService';
import { Permission } from '../middleware/PermissionMiddleware';
import { success, paginated, error, ErrorCodes, AdminUserCreateInput, AdminUserUpdateInput } from '@wudong/shared';

@Controller('/admin-user')
export class AdminUserController {
  @Inject()
  adminUserService: AdminUserService;

  @Get('/list')
  @Permission('admin:user')
  async list(@Query('page') page = 1, @Query('pageSize') pageSize = 20) {
    const result = await this.adminUserService.list(Number(page), Number(pageSize));
    return paginated(result.list, result.total, Number(page), Number(pageSize));
  }

  @Post('/create')
  @Permission('admin:user')
  async create(@Body() body: AdminUserCreateInput) {
    try {
      const user = await this.adminUserService.create(body);
      return success(user);
    } catch (err: any) {
      return error(err.code || ErrorCodes.BAD_REQUEST, err.message);
    }
  }

  @Put('/update')
  @Permission('admin:user')
  async update(@Body() body: AdminUserUpdateInput) {
    try {
      await this.adminUserService.update(body);
      return success(null);
    } catch (err: any) {
      return error(err.code || ErrorCodes.NOT_FOUND, err.message);
    }
  }

  @Put('/status')
  @Permission('admin:user')
  async toggleStatus(@Query('id') id: number) {
    try {
      await this.adminUserService.toggleStatus(Number(id));
      return success(null);
    } catch (err: any) {
      return error(err.code || ErrorCodes.NOT_FOUND, err.message);
    }
  }

  @Delete('/delete')
  @Permission('admin:user')
  async delete(@Query('id') id: number) {
    try {
      await this.adminUserService.delete(Number(id));
      return success(null);
    } catch (err: any) {
      return error(err.code || ErrorCodes.BAD_REQUEST, err.message);
    }
  }
}
```

- [ ] **Step 6: 更新 configuration.ts 注册 PermissionMiddleware**

```typescript
async onReady() {
  this.app.useMiddleware([ResponseMiddleware, AuthMiddleware, PermissionMiddleware]);
}
```

- [ ] **Step 7: 编译验证**

```bash
cd ~/Desktop/wudong-admin
pnpm build:shared
cd packages/api && npx tsc --noEmit
```

- [ ] **Step 8: Commit**

```bash
git add packages/api/src/service/RoleService.ts
git add packages/api/src/service/AdminUserService.ts
git add packages/api/src/controller/RoleController.ts
git add packages/api/src/controller/AdminUserController.ts
git add packages/api/src/middleware/PermissionMiddleware.ts
git add packages/api/src/configuration.ts
git commit -m "feat(api): implement RBAC - role & admin user CRUD

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 7: Web 管理前端 — 项目骨架 + 登录页

**Files:**
- Create: `packages/web/package.json`
- Create: `packages/web/tsconfig.json`
- Create: `packages/web/vite.config.ts`
- Create: `packages/web/index.html`
- Create: `packages/web/src/main.tsx`
- Create: `packages/web/src/App.tsx`
- Create: `packages/web/src/api/request.ts`
- Create: `packages/web/src/api/auth.ts`
- Create: `packages/web/src/stores/auth.ts`
- Create: `packages/web/src/pages/login/index.tsx`
- Create: `packages/web/src/pages/login/index.less`
- Create: `packages/web/src/layouts/AdminLayout.tsx`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "@wudong/web",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@ant-design/icons": "^5.3.0",
    "antd": "^5.15.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "zustand": "^4.5.0",
    "axios": "^1.6.0",
    "@wudong/shared": "workspace:*"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.1.0",
    "typescript": "^5.4.0"
  }
}
```

- [ ] **Step 2: 创建 tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: 创建 vite.config.ts**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:7001',
        changeOrigin: true,
      },
    },
  },
});
```

- [ ] **Step 4: 创建 index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>乌东文旅管理后台</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

- [ ] **Step 5: 创建 src/api/request.ts** (axios 封装)

```typescript
import axios, { AxiosError } from 'axios';
import { message } from 'antd';
import type { ApiResponse } from '@wudong/shared';

const request = axios.create({
  baseURL: '/api/admin',
  timeout: 15000,
});

// 请求拦截器 — 携带 token
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器 — 统一错误处理
request.interceptors.response.use(
  (response) => {
    const data: ApiResponse = response.data;
    if (data.code !== 0) {
      message.error(data.message || '请求失败');
      // 401 跳转登录
      if (data.code === 401) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
      return Promise.reject(data);
    }
    return data.data as any;
  },
  (error: AxiosError) => {
    message.error('网络错误，请稍后重试');
    return Promise.reject(error);
  },
);

export default request;
```

- [ ] **Step 6: 创建 src/api/auth.ts**

```typescript
import request from './request';
import type { LoginInput, LoginResponse, ProfileDTO } from '@wudong/shared';

export const authApi = {
  login: (data: LoginInput) => request.post<any, LoginResponse>('/auth/login', data),
  refresh: (refreshToken: string) => request.post<any, LoginResponse>('/auth/refresh', { refreshToken }),
  profile: () => request.get<any, ProfileDTO>('/auth/profile'),
  logout: () => request.post('/auth/logout'),
};
```

- [ ] **Step 7: 创建 src/stores/auth.ts**

```typescript
import { create } from 'zustand';
import type { ProfileDTO } from '@wudong/shared';
import { authApi } from '../api/auth';

interface AuthState {
  profile: ProfileDTO | null;
  loading: boolean;
  fetchProfile: () => Promise<void>;
  setProfile: (profile: ProfileDTO | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  profile: null,
  loading: false,
  fetchProfile: async () => {
    set({ loading: true });
    try {
      const profile = await authApi.profile();
      set({ profile, loading: false });
    } catch {
      set({ profile: null, loading: false });
    }
  },
  setProfile: (profile) => set({ profile }),
  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ profile: null });
    window.location.href = '/login';
  },
}));
```

- [ ] **Step 8: 创建 src/pages/login/index.tsx**

```typescript
import React, { useState } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { authApi } from '../../api/auth';
import { useAuthStore } from '../../stores/auth';
import { useNavigate } from 'react-router-dom';
import './index.less';

const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { setProfile } = useAuthStore();
  const navigate = useNavigate();

  const onFinish = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const result = await authApi.login(values);
      localStorage.setItem('accessToken', result.accessToken);
      localStorage.setItem('refreshToken', result.refreshToken);
      const profile = await authApi.profile();
      setProfile(profile);
      message.success('登录成功');
      navigate('/dashboard');
    } catch {
      // 错误已在拦截器处理
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <Card className="login-card" title="乌东文旅管理后台">
        <Form onFinish={onFinish} size="large">
          <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input prefix={<UserOutlined />} placeholder="用户名" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
```

- [ ] **Step 9: 创建 src/pages/login/index.less**

```less
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  .login-card {
    width: 400px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  }
}
```

- [ ] **Step 10: 创建 src/layouts/AdminLayout.tsx**

```typescript
import React, { useEffect } from 'react';
import { Layout, Menu, Button, Dropdown, Avatar } from 'antd';
import {
  DashboardOutlined, UserOutlined, TeamOutlined,
  ShoppingCartOutlined, FileTextOutlined,
  PictureOutlined, SettingOutlined, LogoutOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/auth';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '仪表盘' },
  { key: '/user', icon: <UserOutlined />, label: '用户管理', children: [
    { key: '/user/list', label: '用户列表' },
  ]},
  { key: '/merchant', icon: <TeamOutlined />, label: '商家管理', children: [
    { key: '/merchant/review', label: '入驻审核' },
    { key: '/merchant/list', label: '商家列表' },
  ]},
  { key: '/order', icon: <ShoppingCartOutlined />, label: '订单管理', children: [
    { key: '/order/list', label: '订单列表' },
  ]},
  { key: '/content', icon: <FileTextOutlined />, label: '内容管理', children: [
    { key: '/content/review', label: '内容审核' },
    { key: '/content/report', label: '举报管理' },
  ]},
  { key: '/operation', icon: <PictureOutlined />, label: '运营管理', children: [
    { key: '/operation/banner', label: 'Banner管理' },
  ]},
  { key: '/system', icon: <SettingOutlined />, label: '系统设置', children: [
    { key: '/system/admin-user', label: '管理员管理' },
    { key: '/system/role', label: '角色管理' },
    { key: '/system/log', label: '操作日志' },
  ]},
];

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, fetchProfile, logout } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token && !profile) {
      fetchProfile();
    }
  }, []);

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const userMenu = {
    items: [
      { key: 'profile', icon: <UserOutlined />, label: '个人信息' },
      { type: 'divider' as const },
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
    ],
    onClick: ({ key }: { key: string }) => {
      if (key === 'logout') logout();
    },
  };

  // 选中当前路由的父菜单
  const openKeys = location.pathname.split('/').slice(0, -1).join('/');

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18, fontWeight: 'bold' }}>
          乌东文旅
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={['/system']}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <Dropdown menu={userMenu}>
            <span style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} style={{ marginRight: 8 }} />
              {profile?.realName || profile?.username || '管理员'}
            </span>
          </Dropdown>
        </Header>
        <Content style={{ margin: 24, background: '#fff', padding: 24, borderRadius: 8 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
```

- [ ] **Step 11: 创建 src/App.tsx**

```typescript
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import AdminLayout from './layouts/AdminLayout';
import LoginPage from './pages/login';

// 占位页面（待 Phase 2-4 实现）
const Placeholder = ({ title }: { title: string }) => (
  <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>{title} - 开发中</div>
);

const App: React.FC = () => {
  return (
    <ConfigProvider locale={zhCN}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<AdminLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Placeholder title="仪表盘" />} />
            <Route path="user/list" element={<Placeholder title="用户列表" />} />
            <Route path="merchant/review" element={<Placeholder title="入驻审核" />} />
            <Route path="merchant/list" element={<Placeholder title="商家列表" />} />
            <Route path="order/list" element={<Placeholder title="订单列表" />} />
            <Route path="content/review" element={<Placeholder title="内容审核" />} />
            <Route path="content/report" element={<Placeholder title="举报管理" />} />
            <Route path="operation/banner" element={<Placeholder title="Banner管理" />} />
            <Route path="system/admin-user" element={<Placeholder title="管理员管理" />} />
            <Route path="system/role" element={<Placeholder title="角色管理" />} />
            <Route path="system/log" element={<Placeholder title="操作日志" />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
};

export default App;
```

- [ ] **Step 12: 创建 src/main.tsx**

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] **Step 13: 安装依赖并验证**

```bash
cd ~/Desktop/wudong-admin
pnpm install
cd packages/web
npx tsc --noEmit
```

- [ ] **Step 14: Commit**

```bash
git add packages/web/
git commit -m "feat(web): scaffold React+Ant Design with login page and layout

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 8: 微信小程序 — 项目骨架 + 登录

**Files:**
- Create: `packages/miniapp/project.config.json`
- Create: `packages/miniapp/app.json`
- Create: `packages/miniapp/app.ts`
- Create: `packages/miniapp/app.less`
- Create: `packages/miniapp/pages/login/login.ts`
- Create: `packages/miniapp/pages/login/login.json`
- Create: `packages/miniapp/pages/login/login.wxml`
- Create: `packages/miniapp/pages/login/login.wxss`
- Create: `packages/miniapp/pages/index/index.ts`
- Create: `packages/miniapp/pages/index/index.json`
- Create: `packages/miniapp/pages/index/index.wxml`
- Create: `packages/miniapp/utils/request.ts`

- [ ] **Step 1: 创建 project.config.json**

```json
{
  "description": "乌东文旅管理后台 - 管理员端",
  "packOptions": { "ignore": [] },
  "setting": {
    "bundle": false,
    "userConfirmedBundleSwitch": false,
    "urlCheck": true,
    "scopeDataCheck": false,
    "coverView": true,
    "es6": true,
    "postcss": true,
    "compileHotReLoad": false,
    "lazyloadPlaceholderEnable": false,
    "preloadBackgroundData": false,
    "minified": true,
    "autoAudits": false,
    "newFeature": true,
    "nodeModules": false,
    "uglifyFileName": false,
    "uploadWithSourceMap": true
  },
  "appid": "your-app-id",
  "projectname": "wudong-admin-miniapp",
  "libVersion": "3.3.0"
}
```

- [ ] **Step 2: 创建 app.json**

```json
{
  "pages": ["pages/login/login", "pages/index/index"],
  "window": {
    "navigationBarTitleText": "乌东文旅管理",
    "navigationBarBackgroundColor": "#fff"
  },
  "style": "v2",
  "sitemapLocation": "sitemap.json"
}
```

- [ ] **Step 3: 创建 app.ts**

```typescript
App({
  globalData: {
    accessToken: '',
    refreshToken: '',
    userInfo: null,
  },
  onLaunch() {
    // 检查是否有登录态
    const token = wx.getStorageSync('accessToken');
    if (token) {
      this.globalData.accessToken = token;
    }
  },
});
```

- [ ] **Step 4: 创建 utils/request.ts**

```typescript
const BASE_URL = 'https://api.wudong.com/api/admin';

function request<T = any>(options: WechatMiniprogram.RequestOption): Promise<T> {
  const token = wx.getStorageSync('accessToken');
  return new Promise((resolve, reject) => {
    wx.request({
      ...options,
      url: BASE_URL + options.url,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.header,
      },
      success(res: any) {
        const data = res.data;
        if (data.code === 0) {
          resolve(data.data);
        } else if (data.code === 401) {
          wx.removeStorageSync('accessToken');
          wx.removeStorageSync('refreshToken');
          wx.reLaunch({ url: '/pages/login/login' });
          reject(data);
        } else {
          wx.showToast({ title: data.message || '请求失败', icon: 'none' });
          reject(data);
        }
      },
      fail(err) {
        wx.showToast({ title: '网络错误', icon: 'none' });
        reject(err);
      },
    });
  });
}

export const authApi = {
  login: (data: { username: string; password: string }) =>
    request({ url: '/auth/login', method: 'POST', data }),
  profile: () => request({ url: '/auth/profile', method: 'GET' }),
};
```

- [ ] **Step 5: 创建 pages/login 页面**

`login.wxml`:
```xml
<view class="login-container">
  <view class="login-card">
    <view class="login-title">乌东文旅管理</view>
    <input class="login-input" placeholder="用户名" bindinput="onUsernameInput" />
    <input class="login-input" password placeholder="密码" bindinput="onPasswordInput" />
    <button class="login-btn" type="primary" loading="{{loading}}" bindtap="onLogin">登录</button>
  </view>
</view>
```

`login.wxss`:
```css
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea, #764ba2);
}
.login-card {
  width: 80%;
  background: #fff;
  border-radius: 16px;
  padding: 40px 24px;
  text-align: center;
}
.login-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 32px;
  color: #333;
}
.login-input {
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
  font-size: 16px;
  background: #f5f5f5;
}
.login-btn {
  margin-top: 16px;
  border-radius: 8px;
  height: 44px;
  line-height: 44px;
}
```

`login.ts`:
```typescript
Page({
  data: {
    username: '',
    password: '',
    loading: false,
  },
  onUsernameInput(e: any) {
    this.setData({ username: e.detail.value });
  },
  onPasswordInput(e: any) {
    this.setData({ password: e.detail.value });
  },
  async onLogin() {
    if (!this.data.username || !this.data.password) {
      wx.showToast({ title: '请输入用户名和密码', icon: 'none' });
      return;
    }
    this.setData({ loading: true });
    try {
      const { authApi } = require('../../utils/request');
      const result = await authApi.login({
        username: this.data.username,
        password: this.data.password,
      });
      wx.setStorageSync('accessToken', result.accessToken);
      wx.setStorageSync('refreshToken', result.refreshToken);
      wx.reLaunch({ url: '/pages/index/index' });
    } catch {
      // 错误已在 request 中处理
    } finally {
      this.setData({ loading: false });
    }
  },
});
```

`login.json`:
```json
{ "navigationBarTitleText": "登录" }
```

- [ ] **Step 6: 创建 pages/index 首页**

`index.wxml`:
```xml
<view class="index-container">
  <view class="pending-section">
    <view class="section-title">待办事项</view>
    <view class="pending-card" wx:for="{{pendingItems}}" wx:key="key" bindtap="goToPage" data-url="{{item.url}}">
      <text class="pending-label">{{item.label}}</text>
      <text class="pending-count">{{item.count}}</text>
    </view>
  </view>
  <view class="logout-btn" bindtap="onLogout">退出登录</view>
</view>
```

`index.wxss`:
```css
.index-container { padding: 24px 16px; }
.section-title { font-size: 18px; font-weight: bold; margin-bottom: 16px; }
.pending-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.pending-label { font-size: 15px; color: #333; }
.pending-count {
  background: #ff4d4f;
  color: #fff;
  border-radius: 12px;
  padding: 2px 10px;
  font-size: 13px;
}
.logout-btn {
  margin-top: 48px;
  text-align: center;
  color: #ff4d4f;
  font-size: 16px;
  padding: 12px;
}
```

`index.ts`:
```typescript
Page({
  data: {
    pendingItems: [
      { key: 'merchant-review', label: '商家入驻审核', count: 0, url: '' },
      { key: 'content-review', label: '内容审核', count: 0, url: '' },
      { key: 'report', label: '举报处理', count: 0, url: '' },
    ],
  },
  onShow() {
    this.loadPendingCounts();
  },
  async loadPendingCounts() {
    // Phase 1 仅展示框架，数据待 Phase 2 对接
  },
  goToPage(e: any) {
    const url = e.currentTarget.dataset.url;
    if (url) wx.navigateTo({ url });
  },
  onLogout() {
    wx.removeStorageSync('accessToken');
    wx.removeStorageSync('refreshToken');
    wx.reLaunch({ url: '/pages/login/login' });
  },
});
```

`index.json`:
```json
{ "navigationBarTitleText": "待办中心" }
```

- [ ] **Step 7: Commit**

```bash
git add packages/miniapp/
git commit -m "feat(miniapp): scaffold WeChat Mini Program with login page

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 9: 操作日志中间件 + Seed 脚本完善

**Files:**
- Create: `packages/api/src/middleware/LogMiddleware.ts`
- Create: `packages/api/src/service/LogService.ts`
- Create: `packages/api/src/controller/LogController.ts`
- Modify: `packages/api/src/configuration.ts`

- [ ] **Step 1: 创建 LogService.ts**

```typescript
import { Provide, Scope, ScopeEnum } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { OperationLog } from '../entity/OperationLog.entity';
import { OperationLogDTO } from '@wudong/shared';

@Provide()
@Scope(ScopeEnum.Singleton)
export class LogService {
  @InjectEntityModel(OperationLog)
  private logRepo: Repository<OperationLog>;

  async list(page = 1, pageSize = 20): Promise<{ list: OperationLogDTO[]; total: number }> {
    const [logs, total] = await this.logRepo.findAndCount({
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { createdAt: 'DESC' },
    });
    return {
      list: logs.map(l => ({
        id: l.id,
        operatorId: l.operatorId,
        operatorName: l.operatorName,
        action: l.action,
        module: l.module,
        targetId: l.targetId,
        detail: l.detail,
        ip: l.ip,
        createdAt: l.createdAt.toISOString(),
      })),
      total,
    };
  }

  async create(data: Partial<OperationLog>): Promise<void> {
    await this.logRepo.save(this.logRepo.create(data));
  }
}
```

- [ ] **Step 2: 创建 LogMiddleware.ts**

```typescript
import { Middleware, IMiddleware, Inject } from '@midwayjs/core';
import { Context, NextFunction } from '@midwayjs/koa';
import { LogService } from '../service/LogService';

@Middleware()
export class LogMiddleware implements IMiddleware<Context, NextFunction> {
  @Inject()
  logService: LogService;

  resolve() {
    return async (ctx: Context, next: NextFunction) => {
      await next();
      // 只记录写操作 (POST, PUT, DELETE)
      if (!['POST', 'PUT', 'DELETE'].includes(ctx.method)) return;

      const user = ctx.state.user;
      if (!user) return;

      const url = ctx.path;
      const module = url.split('/')[3] || ''; // /api/admin/{module}/...
      const action = url.split('/').slice(4).join(':') || ctx.method.toLowerCase();

      // 异步记录日志，不阻塞响应
      this.logService.create({
        operatorId: user.userId,
        operatorName: user.username,
        action: `${ctx.method}:${action}`,
        module,
        detail: { url, body: ctx.method === 'GET' ? null : ctx.request.body },
        ip: ctx.ip,
      }).catch(console.error);
    };
  }

  static getName(): string {
    return 'log';
  }

  match(ctx: Context): boolean {
    return ctx.path.startsWith('/api/admin/');
  }
}
```

- [ ] **Step 3: 创建 LogController.ts**

```typescript
import { Controller, Get, Query, Inject } from '@midwayjs/core';
import { LogService } from '../service/LogService';
import { Permission } from '../middleware/PermissionMiddleware';
import { paginated } from '@wudong/shared';

@Controller('/log')
export class LogController {
  @Inject()
  logService: LogService;

  @Get('/list')
  @Permission('log')
  async list(@Query('page') page = 1, @Query('pageSize') pageSize = 20) {
    const result = await this.logService.list(Number(page), Number(pageSize));
    return paginated(result.list, result.total, Number(page), Number(pageSize));
  }
}
```

- [ ] **Step 4: 更新 configuration.ts 注册 LogMiddleware**

```typescript
async onReady() {
  this.app.useMiddleware([ResponseMiddleware, AuthMiddleware, PermissionMiddleware, LogMiddleware]);
}
```

- [ ] **Step 5: 编译验证**

```bash
cd packages/api && npx tsc --noEmit
```

- [ ] **Step 6: Commit**

```bash
git add packages/api/src/middleware/LogMiddleware.ts
git add packages/api/src/service/LogService.ts
git add packages/api/src/controller/LogController.ts
git add packages/api/src/configuration.ts
git commit -m "feat(api): add operation log middleware and log query API

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 10: Phase 1 集成测试与验证

- [ ] **Step 1: 启动 MySQL 和 Redis**

```bash
# 确保 MySQL 运行中，创建数据库
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS wudong_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

- [ ] **Step 2: 配置环境变量**

Create `packages/api/.env`:
```
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DB=wudong_admin
JWT_SECRET=wudong-jwt-secret-2026
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

- [ ] **Step 3: 启动 API 服务**

```bash
cd ~/Desktop/wudong-admin/packages/api
pnpm dev
```

- [ ] **Step 4: 验证 API 健康检查**

```bash
curl http://localhost:7001/api/admin/health
# 期望: {"code":0,"data":{"status":"ok","timestamp":"..."},"message":"success"}
```

- [ ] **Step 5: 测试登录接口**

```bash
# 先 seed 创建管理员（如果表为空，需要手动运行 seed）
# 或通过 MySQL 插入初始数据

# 测试登录
curl -X POST http://localhost:7001/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
# 期望: {"code":0,"data":{"accessToken":"...","refreshToken":"...","expiresIn":604800},"message":"success"}
```

- [ ] **Step 6: 测试 RBAC 接口**

```bash
# 使用上一步获取的 token
TOKEN="<accessToken>"

# 获取角色列表
curl http://localhost:7001/api/admin/role/list?page=1&pageSize=20 \
  -H "Authorization: Bearer $TOKEN"

# 获取管理员列表
curl http://localhost:7001/api/admin/admin-user/list?page=1&pageSize=20 \
  -H "Authorization: Bearer $TOKEN"
```

- [ ] **Step 7: 启动 Web 前端验证登录流程**

```bash
cd ~/Desktop/wudong-admin/packages/web
pnpm dev
```

浏览器打开 `http://localhost:3000`，验证：
- 访问任意页面 → 跳转到登录页
- 输入 admin/admin123 → 登录成功 → 跳转到仪表盘
- 侧边栏展示完整菜单结构
- 右上角显示管理员姓名

- [ ] **Step 8: 小程序真机或开发者工具验证**

在微信开发者工具中打开 `packages/miniapp/` 目录，验证：
- 启动显示登录页
- 输入账号密码后登录成功
- 跳转到待办首页

- [ ] **Step 9: 最终提交**

```bash
cd ~/Desktop/wudong-admin
git add -A
git commit -m "chore: Phase 1 complete - core framework with auth and RBAC

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
git tag phase-1-core
```

---

## 后续 Phase 规划（概要）

### Phase 2: 用户管理 + 商家审核
- 新增 Controller/Service: `UserController`, `MerchantController`
- Web 页面: 用户列表/详情, 商家审核/列表
- 小程序: 审核待办集成

### Phase 3: 订单管理 + 内容审核
- 新增 Controller/Service: `OrderController`, `ContentController`, `ReportController`
- Web 页面: 订单列表/详情, 内容审核, 举报管理
- 小程序: 订单查看

### Phase 4: 运营管理 + 收尾
- 新增 Controller/Service: `BannerController`, `DashboardController`
- Web 页面: Banner管理, 仪表盘
- 小程序: 消息通知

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

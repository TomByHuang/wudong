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

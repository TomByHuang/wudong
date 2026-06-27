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

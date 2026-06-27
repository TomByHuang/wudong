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

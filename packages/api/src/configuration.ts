import { Configuration, App, ILifeCycle } from '@midwayjs/core';
import * as koa from '@midwayjs/koa';
import * as orm from '@midwayjs/typeorm';
import * as jwt from '@midwayjs/jwt';
import * as validate from '@midwayjs/validate';
import * as captcha from '@midwayjs/captcha';
import { join } from 'path';
import { ResponseMiddleware } from './global';
import { AuthMiddleware } from './middleware/AuthMiddleware';
import { PermissionMiddleware } from './middleware/PermissionMiddleware';
import { LogMiddleware } from './middleware/LogMiddleware';

@Configuration({
  imports: [koa, orm, jwt, validate, captcha],
  importConfigs: [join(__dirname, './config')],
})
export class ContainerConfiguration implements ILifeCycle {
  @App()
  app: koa.Application;

  async onReady() {
    this.app.useMiddleware([ResponseMiddleware, AuthMiddleware, PermissionMiddleware, LogMiddleware]);
  }
}

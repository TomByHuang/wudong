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

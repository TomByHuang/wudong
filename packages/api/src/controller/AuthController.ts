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

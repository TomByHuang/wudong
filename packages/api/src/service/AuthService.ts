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

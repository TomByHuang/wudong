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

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

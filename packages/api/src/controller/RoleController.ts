import { Controller, Get, Post, Put, Delete, Body, Query, Inject } from '@midwayjs/core';
import { RoleService } from '../service/RoleService';
import { Permission } from '../middleware/PermissionMiddleware';
import { success, paginated, error, ErrorCodes, RoleCreateInput, RoleUpdateInput } from '@wudong/shared';

@Controller('/role')
export class RoleController {
  @Inject()
  roleService: RoleService;

  @Get('/list')
  @Permission('role')
  async list(@Query('page') page = 1, @Query('pageSize') pageSize = 20) {
    const result = await this.roleService.list(Number(page), Number(pageSize));
    return paginated(result.list, result.total, Number(page), Number(pageSize));
  }

  @Post('/create')
  @Permission('role')
  async create(@Body() body: RoleCreateInput) {
    try {
      const role = await this.roleService.create(body);
      return success(role);
    } catch (err: any) {
      return error(err.code || ErrorCodes.BAD_REQUEST, err.message);
    }
  }

  @Put('/update')
  @Permission('role')
  async update(@Body() body: RoleUpdateInput) {
    try {
      const role = await this.roleService.update(body);
      return success(role);
    } catch (err: any) {
      return error(err.code || ErrorCodes.NOT_FOUND, err.message);
    }
  }

  @Delete('/delete')
  @Permission('role')
  async delete(@Query('id') id: number) {
    try {
      await this.roleService.delete(Number(id));
      return success(null);
    } catch (err: any) {
      return error(err.code || ErrorCodes.BAD_REQUEST, err.message);
    }
  }
}

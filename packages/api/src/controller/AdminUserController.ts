import { Controller, Get, Post, Put, Delete, Body, Query, Inject } from '@midwayjs/core';
import { AdminUserService } from '../service/AdminUserService';
import { Permission } from '../middleware/PermissionMiddleware';
import { success, paginated, error, ErrorCodes, AdminUserCreateInput, AdminUserUpdateInput } from '@wudong/shared';

@Controller('/admin-user')
export class AdminUserController {
  @Inject()
  adminUserService: AdminUserService;

  @Get('/list')
  @Permission('admin:user')
  async list(@Query('page') page = 1, @Query('pageSize') pageSize = 20) {
    const result = await this.adminUserService.list(Number(page), Number(pageSize));
    return paginated(result.list, result.total, Number(page), Number(pageSize));
  }

  @Post('/create')
  @Permission('admin:user')
  async create(@Body() body: AdminUserCreateInput) {
    try {
      const user = await this.adminUserService.create(body);
      return success(user);
    } catch (err: any) {
      return error(err.code || ErrorCodes.BAD_REQUEST, err.message);
    }
  }

  @Put('/update')
  @Permission('admin:user')
  async update(@Body() body: AdminUserUpdateInput) {
    try {
      await this.adminUserService.update(body);
      return success(null);
    } catch (err: any) {
      return error(err.code || ErrorCodes.NOT_FOUND, err.message);
    }
  }

  @Put('/status')
  @Permission('admin:user')
  async toggleStatus(@Query('id') id: number) {
    try {
      await this.adminUserService.toggleStatus(Number(id));
      return success(null);
    } catch (err: any) {
      return error(err.code || ErrorCodes.NOT_FOUND, err.message);
    }
  }

  @Delete('/delete')
  @Permission('admin:user')
  async delete(@Query('id') id: number) {
    try {
      await this.adminUserService.delete(Number(id));
      return success(null);
    } catch (err: any) {
      return error(err.code || ErrorCodes.BAD_REQUEST, err.message);
    }
  }
}

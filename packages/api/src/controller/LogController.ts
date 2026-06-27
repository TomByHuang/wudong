import { Controller, Get, Query, Inject } from '@midwayjs/core';
import { LogService } from '../service/LogService';
import { Permission } from '../middleware/PermissionMiddleware';
import { paginated } from '@wudong/shared';

@Controller('/log')
export class LogController {
  @Inject()
  logService: LogService;

  @Get('/list')
  @Permission('log')
  async list(@Query('page') page = 1, @Query('pageSize') pageSize = 20) {
    const result = await this.logService.list(Number(page), Number(pageSize));
    return paginated(result.list, result.total, Number(page), Number(pageSize));
  }
}

import { Controller, Get } from '@midwayjs/core';

@Controller('/')
export class HomeController {
  @Get('/health')
  async health(): Promise<{ status: string; timestamp: string }> {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}

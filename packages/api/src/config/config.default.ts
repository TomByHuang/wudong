import { MidwayConfig } from '@midwayjs/core';

export default (): MidwayConfig => {
  return {
    keys: 'wudong-admin-secret-key-2026',
    koa: {
      port: 7001,
      globalPrefix: '/api/admin',
    },
    typeorm: {
      dataSource: {
        default: {
          type: 'mysql',
          host: process.env.MYSQL_HOST || '127.0.0.1',
          port: parseInt(process.env.MYSQL_PORT || '3306'),
          username: process.env.MYSQL_USER || 'root',
          password: process.env.MYSQL_PASSWORD || '',
          database: process.env.MYSQL_DB || 'wudong_admin',
          synchronize: true,
          logging: false,
          entities: ['**/entity/*.entity{.ts,.js}'],
        },
      },
    },
    jwt: {
      secret: process.env.JWT_SECRET || 'wudong-jwt-secret',
      expiresIn: '7d',
    },
    redis: {
      clients: {
        default: {
          host: process.env.REDIS_HOST || '127.0.0.1',
          port: parseInt(process.env.REDIS_PORT || '6379'),
          password: process.env.REDIS_PASSWORD || '',
          db: 0,
        },
      },
    },
  };
};

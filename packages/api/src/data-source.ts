import { DataSource } from 'typeorm';
import { AdminUser } from './entity/AdminUser.entity';
import { AdminRole } from './entity/AdminRole.entity';
import { PlatformUser } from './entity/PlatformUser.entity';
import { Merchant } from './entity/Merchant.entity';
import { MerchantReview } from './entity/MerchantReview.entity';
import { AdminOrder } from './entity/AdminOrder.entity';
import { ContentReport } from './entity/ContentReport.entity';
import { OperationLog } from './entity/OperationLog.entity';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: parseInt(process.env.MYSQL_PORT || '3306'),
  username: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DB || 'wudong_admin',
  synchronize: true,
  logging: false,
  entities: [
    AdminUser,
    AdminRole,
    PlatformUser,
    Merchant,
    MerchantReview,
    AdminOrder,
    ContentReport,
    OperationLog,
  ],
});

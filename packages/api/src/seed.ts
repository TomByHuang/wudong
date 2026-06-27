// 手动 seed 脚本，用于首次启动创建默认管理员
// 执行: npx ts-node src/seed.ts
import { AppDataSource } from './data-source';
import { AdminRole } from './entity/AdminRole.entity';
import { AdminUser } from './entity/AdminUser.entity';
import * as bcrypt from 'bcryptjs';
import { PERMISSIONS } from '@wudong/shared';

const allPermissions = Object.values(PERMISSIONS);

async function seed() {
  await AppDataSource.initialize();

  const roleRepo = AppDataSource.getRepository(AdminRole);
  const userRepo = AppDataSource.getRepository(AdminUser);

  // 创建超级管理员角色
  const existingRole = await roleRepo.findOneBy({ name: '超级管理员' });
  if (!existingRole) {
    const adminRole = roleRepo.create({
      name: '超级管理员',
      permissions: allPermissions,
      description: '系统超级管理员，拥有全部权限',
      status: 1,
    });
    await roleRepo.save(adminRole);

    // 创建默认管理员
    const hash = await bcrypt.hash('admin123', 12);
    const admin = userRepo.create({
      username: 'admin',
      password: hash,
      realName: '系统管理员',
      roleId: adminRole.id,
      status: 1,
    });
    await userRepo.save(admin);
    console.log('Default admin created: admin / admin123');
  } else {
    console.log('Admin role already exists, skipping seed');
  }

  await AppDataSource.destroy();
}

seed().catch(console.error);

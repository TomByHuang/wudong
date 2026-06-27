import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne,
  CreateDateColumn, UpdateDateColumn, JoinColumn,
} from 'typeorm';
import { AdminRole } from './AdminRole.entity';

@Entity('admin_user')
export class AdminUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  username: string;

  @Column({ length: 255, select: false })
  password: string;

  @Column({ name: 'real_name', nullable: true, length: 50 })
  realName: string | null;

  @Column({ nullable: true, length: 20 })
  phone: string | null;

  @Column({ name: 'role_id', nullable: true })
  roleId: number | null;

  @ManyToOne(() => AdminRole)
  @JoinColumn({ name: 'role_id' })
  role: AdminRole | null;

  @Column({ default: 1 })
  status: number;

  @Column({ name: 'last_login_at', nullable: true })
  lastLoginAt: Date | null;

  @Column({ name: 'last_login_ip', nullable: true, length: 50 })
  lastLoginIp: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

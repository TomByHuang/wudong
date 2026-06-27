import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('platform_user')
export class PlatformUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true, length: 100 })
  nickname: string | null;

  @Column({ nullable: true, length: 255 })
  avatar: string | null;

  @Column({ nullable: true, length: 20 })
  phone: string | null;

  @Column({ default: 1 })
  status: number;

  @Column({ name: 'last_login_at', nullable: true })
  lastLoginAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

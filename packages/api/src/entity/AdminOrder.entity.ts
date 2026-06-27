import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('admin_order')
export class AdminOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'order_no', unique: true, length: 50 })
  orderNo: string;

  @Column({ name: 'module_code', length: 50 })
  moduleCode: string;

  @Column({ name: 'module_name', nullable: true, length: 50 })
  moduleName: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ name: 'user_id', nullable: true })
  userId: number | null;

  @Column({ name: 'user_name', nullable: true, length: 100 })
  userName: string | null;

  @Column({ name: 'merchant_id', nullable: true })
  merchantId: number | null;

  @Column({ name: 'merchant_name', nullable: true, length: 200 })
  merchantName: string | null;

  @Column({ default: 0 })
  status: number;

  @Column({ name: 'paid_at', nullable: true })
  paidAt: Date | null;

  @Column({ nullable: true, length: 500 })
  remark: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('merchant')
export class Merchant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'company_name', nullable: true, length: 200 })
  companyName: string | null;

  @Column({ name: 'contact_name', nullable: true, length: 50 })
  contactName: string | null;

  @Column({ name: 'contact_phone', nullable: true, length: 20 })
  contactPhone: string | null;

  @Column({ name: 'module_type', nullable: true, length: 50 })
  moduleType: string | null;

  @Column({ default: 1 })
  status: number;

  @Column({ name: 'audit_status', default: 0 })
  auditStatus: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('content_report')
export class ContentReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'report_type', length: 50 })
  reportType: string;

  @Column({ name: 'target_id' })
  targetId: number;

  @Column({ name: 'reporter_id', nullable: true })
  reporterId: number | null;

  @Column({ name: 'reporter_name', nullable: true, length: 100 })
  reporterName: string | null;

  @Column({ length: 500 })
  reason: string;

  @Column({ default: 0 })
  status: number;

  @Column({ name: 'handled_by', nullable: true, length: 50 })
  handledBy: string | null;

  @Column({ name: 'handled_at', nullable: true })
  handledAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
} from 'typeorm';

@Entity('operation_log')
export class OperationLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'operator_id' })
  operatorId: number;

  @Column({ name: 'operator_name', nullable: true, length: 50 })
  operatorName: string | null;

  @Column({ length: 50 })
  action: string;

  @Column({ nullable: true, length: 50 })
  module: string | null;

  @Column({ name: 'target_id', nullable: true })
  targetId: number | null;

  @Column({ type: 'json', nullable: true })
  detail: object | null;

  @Column({ nullable: true, length: 50 })
  ip: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

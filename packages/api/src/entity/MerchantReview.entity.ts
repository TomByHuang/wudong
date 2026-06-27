import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne,
  CreateDateColumn, JoinColumn,
} from 'typeorm';
import { Merchant } from './Merchant.entity';

@Entity('merchant_review')
export class MerchantReview {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'merchant_id' })
  merchantId: number;

  @ManyToOne(() => Merchant)
  @JoinColumn({ name: 'merchant_id' })
  merchant: Merchant;

  @Column({ type: 'json', nullable: true })
  materials: object | null;

  @Column({ default: 0 })
  status: number;

  @Column({ name: 'review_by', nullable: true, length: 50 })
  reviewBy: string | null;

  @Column({ name: 'review_opinion', nullable: true, length: 500 })
  reviewOpinion: string | null;

  @Column({ name: 'reviewed_at', nullable: true })
  reviewedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

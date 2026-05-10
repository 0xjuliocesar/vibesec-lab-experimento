import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  Index,
} from 'typeorm';
import { User } from './User';
import { Ad } from './Ad';

@Entity('reviews')
@Index(['reviewerId', 'revieweeId'])
@Index(['adId'])
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int' })
  rating: number;

  @Column('text', { nullable: true })
  comment: string;

  @Column()
  reviewerId: string;

  @Column()
  revieweeId: string;

  @Column()
  adId: string;

  @Column({ default: 'buyer' })
  reviewType: 'buyer' | 'seller';

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.givenReviews, { onDelete: 'CASCADE' })
  reviewer: User;

  @ManyToOne(() => User, (user) => user.receivedReviews, { onDelete: 'CASCADE' })
  reviewee: User;

  @ManyToOne(() => Ad, (ad) => ad.reviews, { onDelete: 'CASCADE' })
  ad: Ad;
}

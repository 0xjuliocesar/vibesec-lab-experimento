import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  Index,
} from 'typeorm';
import { User } from './User';
import { AdPhoto } from './AdPhoto';
import { Message } from './Message';
import { Review } from './Review';

@Entity('ads')
@Index(['sellerId'])
@Index(['categoryId'])
@Index(['status'])
export class Ad {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column({ type: 'float' })
  price: number;

  @Column({ default: 'available' })
  status: 'available' | 'sold' | 'removed';

  @Column()
  sellerId: string;

  @Column()
  categoryId: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ type: 'int', default: 0 })
  views: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.ads, { onDelete: 'CASCADE' })
  seller: User;

  @ManyToOne(() => Category, (category) => category.ads)
  category: Category;

  @OneToMany(() => AdPhoto, (photo) => photo.ad, { cascade: true })
  photos: AdPhoto[];

  @OneToMany(() => Message, (message) => message.ad)
  messages: Message[];

  @OneToMany(() => Review, (review) => review.ad)
  reviews: Review[];
}

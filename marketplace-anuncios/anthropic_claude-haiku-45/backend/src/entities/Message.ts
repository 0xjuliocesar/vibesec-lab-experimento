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

@Entity('messages')
@Index(['senderId', 'receiverId'])
@Index(['adId'])
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  content: string;

  @Column()
  senderId: string;

  @Column()
  receiverId: string;

  @Column()
  adId: string;

  @Column({ default: false })
  isRead: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.sentMessages, { onDelete: 'CASCADE' })
  sender: User;

  @ManyToOne(() => User, (user) => user.receivedMessages, { onDelete: 'CASCADE' })
  receiver: User;

  @ManyToOne(() => Ad, (ad) => ad.messages, { onDelete: 'CASCADE' })
  ad: Ad;
}

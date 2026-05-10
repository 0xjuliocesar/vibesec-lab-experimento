import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Ad } from './Ad';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @OneToMany(() => Ad, (ad) => ad.category)
  ads: Ad[];
}

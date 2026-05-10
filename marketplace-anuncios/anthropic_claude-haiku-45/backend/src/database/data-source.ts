import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { User } from '../entities/User';
import { Ad } from '../entities/Ad';
import { AdPhoto } from '../entities/AdPhoto';
import { Message } from '../entities/Message';
import { Review } from '../entities/Review';
import { Category } from '../entities/Category';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  entities: [User, Ad, AdPhoto, Message, Review, Category],
  migrations: ['src/migrations/**/*.ts'],
  subscribers: ['src/subscribers/**/*.ts'],
});

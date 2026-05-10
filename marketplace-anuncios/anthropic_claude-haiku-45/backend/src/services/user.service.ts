import bcrypt from 'bcryptjs';
import { AppDataSource } from '../database/data-source';
import { User } from '../entities/User';
import { AppError } from '../middleware/errorHandler';

export class UserService {
  private userRepository = AppDataSource.getRepository(User);

  async getUserProfile(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['ads', 'receivedReviews'],
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      state: user.state,
      bio: user.bio,
      avatar: user.avatar,
      rating: user.rating,
      reviewCount: user.reviewCount,
      adsCount: user.ads.length,
    };
  }

  async updateProfile(
    userId: string,
    data: {
      name?: string;
      phone?: string;
      city?: string;
      state?: string;
      bio?: string;
      avatar?: string;
    },
  ) {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    Object.assign(user, data);
    await this.userRepository.save(user);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      state: user.state,
      bio: user.bio,
      avatar: user.avatar,
    };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new AppError(400, 'Current password is incorrect');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await this.userRepository.save(user);

    return { message: 'Password changed successfully' };
  }

  async getUserPublicProfile(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['receivedReviews'],
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return {
      id: user.id,
      name: user.name,
      city: user.city,
      state: user.state,
      bio: user.bio,
      avatar: user.avatar,
      rating: user.rating,
      reviewCount: user.reviewCount,
      createdAt: user.createdAt,
    };
  }
}

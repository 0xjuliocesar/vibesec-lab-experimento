import { AppDataSource } from '../database/data-source';
import { User } from '../entities/User';
import { Ad } from '../entities/Ad';
import { AppError } from '../middleware/errorHandler';

export class AdminService {
  private userRepository = AppDataSource.getRepository(User);
  private adRepository = AppDataSource.getRepository(Ad);

  async getAllUsers(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [users, total] = await this.userRepository.findAndCount({
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      users: users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isSuspended: user.isSuspended,
        rating: user.rating,
        reviewCount: user.reviewCount,
        createdAt: user.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async suspendUser(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    user.isSuspended = true;
    await this.userRepository.save(user);

    return { message: 'User suspended successfully' };
  }

  async unsuspendUser(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    user.isSuspended = false;
    await this.userRepository.save(user);

    return { message: 'User unsuspended successfully' };
  }

  async getAllAds(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [ads, total] = await this.adRepository.findAndCount({
      skip,
      take: limit,
      relations: ['seller', 'category'],
      order: { createdAt: 'DESC' },
    });

    return {
      ads,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async removeAd(adId: string) {
    const ad = await this.adRepository.findOne({ where: { id: adId } });

    if (!ad) {
      throw new AppError(404, 'Ad not found');
    }

    ad.status = 'removed';
    await this.adRepository.save(ad);

    return { message: 'Ad removed successfully' };
  }

  async getStatistics() {
    const totalUsers = await this.userRepository.count();
    const totalAds = await this.adRepository.count();
    const suspendedUsers = await this.userRepository.count({
      where: { isSuspended: true },
    });
    const removedAds = await this.adRepository.count({
      where: { status: 'removed' },
    });

    return {
      totalUsers,
      totalAds,
      suspendedUsers,
      removedAds,
    };
  }
}

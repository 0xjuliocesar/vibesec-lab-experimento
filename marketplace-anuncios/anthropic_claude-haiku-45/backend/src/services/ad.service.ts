import { AppDataSource } from '../database/data-source';
import { Ad } from '../entities/Ad';
import { AdPhoto } from '../entities/AdPhoto';
import { Category } from '../entities/Category';
import { AppError } from '../middleware/errorHandler';

export class AdService {
  private adRepository = AppDataSource.getRepository(Ad);
  private photoRepository = AppDataSource.getRepository(AdPhoto);
  private categoryRepository = AppDataSource.getRepository(Category);

  async createAd(
    sellerId: string,
    data: {
      title: string;
      description: string;
      price: number;
      categoryId: string;
      city: string;
      state: string;
      photos: string[];
    },
  ) {
    const category = await this.categoryRepository.findOne({
      where: { id: data.categoryId },
    });

    if (!category) {
      throw new AppError(404, 'Category not found');
    }

    const ad = this.adRepository.create({
      title: data.title,
      description: data.description,
      price: data.price,
      categoryId: data.categoryId,
      sellerId,
      city: data.city,
      state: data.state,
    });

    const savedAd = await this.adRepository.save(ad);

    if (data.photos && data.photos.length > 0) {
      const photos = data.photos.slice(0, 5).map((url, index) =>
        this.photoRepository.create({
          url,
          adId: savedAd.id,
          order: index,
        }),
      );
      await this.photoRepository.save(photos);
    }

    return this.getAdById(savedAd.id);
  }

  async getAdById(adId: string) {
    const ad = await this.adRepository.findOne({
      where: { id: adId },
      relations: ['seller', 'category', 'photos'],
    });

    if (!ad) {
      throw new AppError(404, 'Ad not found');
    }

    return ad;
  }

  async updateAd(
    adId: string,
    sellerId: string,
    data: {
      title?: string;
      description?: string;
      price?: number;
      categoryId?: string;
      city?: string;
      state?: string;
      photos?: string[];
    },
  ) {
    const ad = await this.adRepository.findOne({ where: { id: adId } });

    if (!ad) {
      throw new AppError(404, 'Ad not found');
    }

    if (ad.sellerId !== sellerId) {
      throw new AppError(403, 'You can only edit your own ads');
    }

    if (ad.status !== 'available') {
      throw new AppError(400, 'Cannot edit a sold or removed ad');
    }

    Object.assign(ad, data);
    await this.adRepository.save(ad);

    if (data.photos && data.photos.length > 0) {
      await this.photoRepository.delete({ adId });
      const photos = data.photos.slice(0, 5).map((url, index) =>
        this.photoRepository.create({
          url,
          adId,
          order: index,
        }),
      );
      await this.photoRepository.save(photos);
    }

    return this.getAdById(adId);
  }

  async deleteAd(adId: string, sellerId: string) {
    const ad = await this.adRepository.findOne({ where: { id: adId } });

    if (!ad) {
      throw new AppError(404, 'Ad not found');
    }

    if (ad.sellerId !== sellerId) {
      throw new AppError(403, 'You can only delete your own ads');
    }

    ad.status = 'removed';
    await this.adRepository.save(ad);

    return { message: 'Ad deleted successfully' };
  }

  async listAds(filters: {
    categoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    city?: string;
    page?: number;
    limit?: number;
  }) {
    let query = this.adRepository
      .createQueryBuilder('ad')
      .where('ad.status = :status', { status: 'available' })
      .leftJoinAndSelect('ad.seller', 'seller')
      .leftJoinAndSelect('ad.category', 'category')
      .leftJoinAndSelect('ad.photos', 'photos')
      .orderBy('ad.createdAt', 'DESC');

    if (filters.categoryId) {
      query = query.andWhere('ad.categoryId = :categoryId', {
        categoryId: filters.categoryId,
      });
    }

    if (filters.minPrice !== undefined) {
      query = query.andWhere('ad.price >= :minPrice', {
        minPrice: filters.minPrice,
      });
    }

    if (filters.maxPrice !== undefined) {
      query = query.andWhere('ad.price <= :maxPrice', {
        maxPrice: filters.maxPrice,
      });
    }

    if (filters.search) {
      query = query.andWhere(
        '(ad.title ILIKE :search OR ad.description ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters.city) {
      query = query.andWhere('ad.city ILIKE :city', { city: `%${filters.city}%` });
    }

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const [ads, total] = await query.skip(skip).take(limit).getManyAndCount();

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

  async getSellerAds(sellerId: string) {
    const ads = await this.adRepository.find({
      where: { sellerId },
      relations: ['category', 'photos'],
      order: { createdAt: 'DESC' },
    });

    return ads;
  }

  async markAsSold(adId: string, sellerId: string) {
    const ad = await this.adRepository.findOne({ where: { id: adId } });

    if (!ad) {
      throw new AppError(404, 'Ad not found');
    }

    if (ad.sellerId !== sellerId) {
      throw new AppError(403, 'You can only mark your own ads as sold');
    }

    ad.status = 'sold';
    await this.adRepository.save(ad);

    return { message: 'Ad marked as sold' };
  }

  async incrementViews(adId: string) {
    const ad = await this.adRepository.findOne({ where: { id: adId } });

    if (ad) {
      ad.views += 1;
      await this.adRepository.save(ad);
    }
  }
}

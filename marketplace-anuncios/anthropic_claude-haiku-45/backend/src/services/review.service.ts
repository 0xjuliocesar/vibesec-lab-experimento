import { AppDataSource } from '../database/data-source';
import { Review } from '../entities/Review';
import { User } from '../entities/User';
import { Ad } from '../entities/Ad';
import { AppError } from '../middleware/errorHandler';

export class ReviewService {
  private reviewRepository = AppDataSource.getRepository(Review);
  private userRepository = AppDataSource.getRepository(User);
  private adRepository = AppDataSource.getRepository(Ad);

  async createReview(
    reviewerId: string,
    revieweeId: string,
    adId: string,
    rating: number,
    comment: string,
    reviewType: 'buyer' | 'seller',
  ) {
    if (rating < 1 || rating > 5) {
      throw new AppError(400, 'Rating must be between 1 and 5');
    }

    const existingReview = await this.reviewRepository.findOne({
      where: { reviewerId, revieweeId, adId },
    });

    if (existingReview) {
      throw new AppError(400, 'You have already reviewed this user for this ad');
    }

    const review = this.reviewRepository.create({
      reviewerId,
      revieweeId,
      adId,
      rating,
      comment,
      reviewType,
    });

    await this.reviewRepository.save(review);

    await this.updateUserRating(revieweeId);

    return review;
  }

  async getUserReviews(userId: string) {
    const reviews = await this.reviewRepository.find({
      where: { revieweeId: userId },
      relations: ['reviewer', 'ad'],
      order: { createdAt: 'DESC' },
    });

    return reviews;
  }

  async getReviewsByAd(adId: string) {
    const reviews = await this.reviewRepository.find({
      where: { adId },
      relations: ['reviewer', 'reviewee'],
      order: { createdAt: 'DESC' },
    });

    return reviews;
  }

  private async updateUserRating(userId: string) {
    const reviews = await this.reviewRepository.find({
      where: { revieweeId: userId },
    });

    if (reviews.length === 0) {
      return;
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (user) {
      user.rating = parseFloat(averageRating.toFixed(2));
      user.reviewCount = reviews.length;
      await this.userRepository.save(user);
    }
  }
}

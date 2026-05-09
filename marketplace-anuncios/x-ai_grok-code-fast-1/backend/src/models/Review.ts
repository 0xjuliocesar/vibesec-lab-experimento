import { DataTypes, Model } from 'sequelize';
import sequelize from '../database';
import User from './User';

class Review extends Model {
  public id!: number;
  public rating!: number;
  public comment!: string;
  public reviewerId!: number;
  public reviewedId!: number;
  public adId!: number;
}

Review.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  reviewerId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  reviewedId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  adId: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  sequelize,
  modelName: 'Review'
});

Review.belongsTo(User, { foreignKey: 'reviewerId', as: 'reviewer' });
Review.belongsTo(User, { foreignKey: 'reviewedId', as: 'reviewed' });
Review.belongsTo(Ad, { foreignKey: 'adId' });

export default Review;
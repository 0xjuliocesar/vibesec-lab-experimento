import { DataTypes, Model } from 'sequelize';
import sequelize from '../database';
import User from './User';

class Ad extends Model {
  public id!: number;
  public title!: string;
  public description!: string;
  public price!: number;
  public category!: string;
  public images!: string[];
  public userId!: number;
  public isSold!: boolean;
}

Ad.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  price: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false
  },
  images: {
    type: DataTypes.JSON,
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  isSold: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  sequelize,
  modelName: 'Ad'
});

Ad.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Ad, { foreignKey: 'userId' });

export default Ad;
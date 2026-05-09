import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  owner: mongoose.Schema.Types.ObjectId;
  title: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  isSold: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    images: [{ type: String, required: true }],
    isSold: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model<IProduct>('Product', ProductSchema);

export interface IUser {
  _id: string;
  name: string;
  email: string;
  isVerified: boolean;
  role: 'user' | 'admin';
  isSuspended: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IProduct {
  _id: string;
  owner: IUser;
  title: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  isSold: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IMessage {
  _id: string;
  sender: string;
  content: string;
  timestamp: string;
}

export interface IChat {
  _id: string;
  participants: IUser[];
  product: IProduct;
  messages: IMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface IReview {
  _id: string;
  reviewer: IUser;
  reviewedUser: IUser;
  product: IProduct;
  rating: number;
  comment: string;
  createdAt: string;
}

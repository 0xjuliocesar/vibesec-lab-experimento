import { Request, Response } from 'express';
import User from '../models/User';
import Product from '../models/Product';
import { deleteFileFromCloudinary } from '../utils/cloudinary';

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const suspendUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isSuspended = !user.isSuspended;
    await user.save();

    res.json({ message: `User ${user.name} has been ${user.isSuspended ? 'suspended' : 'unsuspended'}.`, user });
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Optionally, delete all products owned by this user and their images
    const userProducts = await Product.find({ owner: user._id });
    for (const product of userProducts) {
      for (const imageUrl of product.images) {
        await deleteFileFromCloudinary(imageUrl);
      }
      await product.deleteOne();
    }

    await user.deleteOne();
    res.json({ message: 'User and their products removed' });
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.find().populate('owner', 'name email');
    res.json(products);
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const deleteProductByAdmin = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Delete images from cloudinary
    for (const imageUrl of product.images) {
      await deleteFileFromCloudinary(imageUrl);
    }

    await product.deleteOne();
    res.json({ message: 'Product removed by admin' });
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

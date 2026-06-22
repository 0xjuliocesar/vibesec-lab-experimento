import { Request, Response } from 'express';
import Product from '../models/Product';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { deleteFileFromCloudinary, uploadFileToCloudinary } from '../utils/cloudinary';

export const createProduct = async (req: AuthenticatedRequest, res: Response) => {
  const { title, description, price, category } = req.body;
  const files = req.files as Express.Multer.File[];

  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (!files || files.length === 0) {
      return res.status(400).json({ message: 'At least one image is required' });
    }

    const imageUrls: string[] = [];
    for (const file of files) {
      const result = await uploadFileToCloudinary(file.path);
      imageUrls.push(result.secure_url);
    }

    const product = new Product({
      owner: req.user.id,
      title,
      description,
      price,
      category,
      images: imageUrls,
    });

    await product.save();
    res.status(201).json(product);
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const getProducts = async (req: Request, res: Response) => {
  const { category, minPrice, maxPrice, search } = req.query;
  const filter: any = {};

  if (category) {
    filter.category = category;
  }
  if (minPrice) {
    filter.price = { ...filter.price, $gte: parseFloat(minPrice as string) };
  }
  if (maxPrice) {
    filter.price = { ...filter.price, $lte: parseFloat(maxPrice as string) };
  }
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  try {
    const products = await Product.find(filter).populate('owner', 'name email');
    res.json(products);
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id).populate('owner', 'name email');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const getUserProducts = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    const products = await Product.find({ owner: req.user.id }).populate('owner', 'name email');
    res.json(products);
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const updateProduct = async (req: AuthenticatedRequest, res: Response) => {
  const { title, description, price, category, existingImages } = req.body;
  const files = req.files as Express.Multer.File[];

  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.owner.toString() !== req.user?.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    let updatedImages: string[] = existingImages ? JSON.parse(existingImages) : [];

    // Upload new images
    if (files && files.length > 0) {
      for (const file of files) {
        const result = await uploadFileToCloudinary(file.path);
        updatedImages.push(result.secure_url);
      }
    }

    // Remove old images that are no longer in existingImages
    for (const oldImage of product.images) {
      if (!updatedImages.includes(oldImage)) {
        await deleteFileFromCloudinary(oldImage);
      }
    }

    product.title = title || product.title;
    product.description = description || product.description;
    product.price = price || product.price;
    product.category = category || product.category;
    product.images = updatedImages;

    await product.save();
    res.json(product);
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const deleteProduct = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.owner.toString() !== req.user?.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    // Delete images from cloudinary
    for (const imageUrl of product.images) {
      await deleteFileFromCloudinary(imageUrl);
    }

    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const markProductAsSold = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.owner.toString() !== req.user?.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    product.isSold = true;
    await product.save();

    res.json({ message: 'Product marked as sold', product });
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

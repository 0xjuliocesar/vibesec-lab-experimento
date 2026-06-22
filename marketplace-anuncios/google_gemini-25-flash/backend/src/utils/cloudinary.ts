import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadFileToCloudinary = async (filePath: string) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: 'marketplace-products',
    });
    fs.unlinkSync(filePath); // Remove local file after upload
    return result;
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    fs.unlinkSync(filePath); // Ensure local file is removed even on error
    throw new Error('Failed to upload image to Cloudinary');
  }
};

export const deleteFileFromCloudinary = async (imageUrl: string) => {
  try {
    const publicId = imageUrl.split('/').pop()?.split('.')[0];
    if (publicId) {
      await cloudinary.uploader.destroy(`marketplace-products/${publicId}`);
      console.log(`Deleted image: ${publicId}`);
    }
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
    throw new Error('Failed to delete image from Cloudinary');
  }
};

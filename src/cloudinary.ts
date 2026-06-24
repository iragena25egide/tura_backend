import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dsapw6ura',
  api_key: process.env.CLOUDINARY_API_KEY || '216358959135352',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'hrb70wn5xRyDzHn-iHhj7FrPvNQ'
});

export default cloudinary;

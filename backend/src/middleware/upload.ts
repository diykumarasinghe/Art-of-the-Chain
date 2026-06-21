import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

// Setup Cloudinary storage
const storage = new CloudinaryStorage({
  cloudinary: cloudinary as any,
  params: async (req: any, file: any) => {
    return {
      folder: 'art-of-the-chain',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      transformation: [{ width: 1200, height: 1200, crop: 'limit' }],
    };
  },
});

// Configure upload validator
export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB file size limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!') as any, false);
    }
  },
});

// User reference images (max 3)
export const uploadReferenceImages = upload.array('referenceImages', 3);

// Admin progress photos (max 5 at a time)
export const uploadProgressPhotos = upload.array('progressPhotos', 5);

import { diskStorage } from 'multer';
import { v4 as uuidv4 } from 'uuid';
import path = require('path');

export const multerOptions = {
  storage: diskStorage({
    destination: './uploads', // Temporary storage for files
    filename: (req, file, callback) => {
      const ext = path.extname(file.originalname);
      const filename = `${uuidv4()}${ext}`;
      callback(null, filename);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // Limit file size to 5MB
  },
};

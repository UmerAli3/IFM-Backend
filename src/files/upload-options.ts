import { diskStorage } from 'multer';
import fs from 'node:fs';

const getUploadDirectory = (organizationId) => {
  // create directory for year, month, day
  const date = new Date();
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const dateDir = `${year}/${month}/${day}`;

  const dir = `uploads/${organizationId}/${dateDir}`;

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  return dir;
};

const getFilename = (file?: Express.Multer.File) => {
  const timestamp = new Date()
    .toISOString()
    .replace(/[-:.TZ]/g, '')
    .slice(0, 14);
  const extension = file?.originalname?.split('.').pop() || 'png';
  return `${timestamp}.${extension}`;
};

export const UploadOptions = {
  storage: diskStorage({
    destination: (req: any, file, cb) => {
      const tenantId = req.tenant.id;
      const timestamp = new Date()
        .toISOString()
        .replace(/[-:.TZ]/g, '')
        .slice(0, 14);
      const extension = file.originalname.split('.').pop();
      const filename = `${timestamp}.${extension}`;

      const dir = getUploadDirectory(tenantId);

      // extract extension from original filename
      cb(null, dir);
    },
    filename(
      req: any,
      file: Express.Multer.File,
      callback: (error: Error | null, filename: string) => void,
    ) {
      const filename = getFilename(file);
      callback(null, filename);
    },
  }),
};

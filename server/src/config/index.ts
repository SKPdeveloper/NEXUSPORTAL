import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  jwt: {
    secret: process.env.JWT_SECRET || 'change-me-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:3004')
      .split(',')
      .map(o => o.trim()),
  },

  upload: {
    dir: process.env.UPLOAD_DIR || './uploads',
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '26214400', 10),
  },

  sla: {
    urgent: 4 * 60 * 60 * 1000,    // 4 hours
    high: 24 * 60 * 60 * 1000,     // 24 hours
    normal: 72 * 60 * 60 * 1000,   // 72 hours
    low: 7 * 24 * 60 * 60 * 1000,  // 7 days
  },
};

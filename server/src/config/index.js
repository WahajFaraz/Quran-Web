const config = {
  port: parseInt(process.env.PORT, 10) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/nur-al-quran',
  jwtSecret: process.env.JWT_SECRET || 'nur-al-quran-super-secret-key-2024',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || 'your-cloud',
    apiKey: process.env.CLOUDINARY_API_KEY || 'your-key',
    apiSecret: process.env.CLOUDINARY_API_SECRET || 'your-secret',
  },
  emailFrom: process.env.EMAIL_FROM || 'noreply@nuralquran.com',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
  get isDevelopment() {
    return this.nodeEnv === 'development';
  },
  get isProduction() {
    return this.nodeEnv === 'production';
  },
};

module.exports = config;

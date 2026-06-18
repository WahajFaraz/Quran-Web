const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

dotenv.config({ path: require('path').join(__dirname, '..', '.env') });

const connectDB = require('./config/db');
const config = require('./config/index');
const { errorHandler } = require('./middleware/errorHandler');
const AppError = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const quranRoutes = require('./routes/quranRoutes');
const hifzRoutes = require('./routes/hifzRoutes');
const qaRoutes = require('./routes/qaRoutes');
const hadithRoutes = require('./routes/hadithRoutes');
const prayerRoutes = require('./routes/prayerRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const aalimRoutes = require('./routes/aalimRoutes');
const adminRoutes = require('./routes/adminRoutes');
const subscriberRoutes = require('./routes/subscriberRoutes');
const contactRoutes = require('./routes/contactRoutes');

const app = express();

connectDB();

app.use(helmet());
app.use(cors({
  origin: config.clientUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

if (config.isDevelopment) {
  app.use(morgan('dev'));
}

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
});
app.use('/api', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Nur Al-Quran API is running',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/quran', quranRoutes);
app.use('/api/hifz', hifzRoutes);
app.use('/api/qa', qaRoutes);
app.use('/api/hadith', hadithRoutes);
app.use('/api/prayer', prayerRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/aalims', aalimRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', subscriberRoutes);
app.use('/api/contact', contactRoutes);

app.all('*', (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

app.use(errorHandler);

const PORT = config.port;
const server = app.listen(PORT, () => {
  console.log(`Nur Al-Quran server running on port ${PORT} in ${config.nodeEnv} mode`);
  // warm up the all-ayahs cache in background
  setTimeout(() => {
    const { getCachedAyahs } = require('./controllers/quranController');
    getCachedAyahs().then(ayahs => {
      console.log(`All ayahs cache warmed: ${ayahs.length} ayahs`);
    }).catch(() => {});
  }, 2000);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  server.close(() => {
    process.exit(1);
  });
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  server.close(() => {
    process.exit(1);
  });
});

module.exports = app;

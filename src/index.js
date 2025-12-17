import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from '../src/config/db.js';
import adminRoutes from '../src/routes/adminRoutes.js';
import userRoutes from '../src/routes/userRoutes.js';
import swipeRoutes from './routes/swipeRoutes.js';
import preferencesRoutes from './routes/preferencesRoutes.js';
import socialRoutes from './routes/socialRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import blockRoutes from './routes/blockRoutes.js';
import successPage from './successPage.js';
import musicRouter from './routes/musicRoutes.js';
import logger from './middlewares/logger.js';
import eventRoutes from './routes/eventRoutes.js';
import s3Routes from './routes/s3Routes.js';
import banRouter from './routes/banRoutes.js';
import filterRoutes from './routes/filterRoutes.js';
import ebookRoutes from './routes/ebookRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import externalLinkRoutes from './routes/externallinkRoutes.js';
import datingTipRoutes from './routes/datingtipRoutes.js';
import subPlanRoutes from './routes/subPlanRoutes.js';
import warningRoutes from './routes/warningRoutes.js';
import faqRoutes from './routes/faqRoutes.js';
import annountmentsRouts from './routes/announcementsRoutes.js';
import matchMakerRoutes from './routes/matchMakerRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import successRoutes from './routes/successRoutes.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, '..', 'uploads');
app.use('/uploads', express.static(uploadsDir));

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/youtube', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'youtube.html'));
});

const adminDashboardPath = path.join(
  __dirname,
  '..',
  'admin-dashboard',
  'dist'
);
app.use('/admin', express.static(adminDashboardPath));
app.use('/assets', express.static(path.join(adminDashboardPath, 'assets')));

// Routes
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/swipes', swipeRoutes);
app.use('/api/preferences', preferencesRoutes);
app.use('/api/spotify', socialRoutes);
app.use('/api/social', successPage);
app.use('/api/music', musicRouter);

app.use('/api/filter', filterRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/warning', warningRoutes);
app.use('/api/event', eventRoutes);
app.use('/api/block', blockRoutes);
app.use('/api/ban',banRouter);
app.use('/api/s3', s3Routes);

app.use('/api/ebook', ebookRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/external', externalLinkRoutes);
app.use('/api/datingtip', datingTipRoutes);

app.use('/api/subplan', subPlanRoutes);
app.use('/api/announment', annountmentsRouts);
app.use('/api/faq', faqRoutes);
app.use('/api/matchmaker', matchMakerRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/success-stories', successRoutes);

app.get('/admin/*', (req, res) => {
  res.sendFile(path.join(adminDashboardPath, 'index.html'));
});

// app.get('/', (req, res) => {
//   res.status(200).send('Perfect Love Server is Running');
// });
// Serve main frontend build
const mainAppPath = path.join(__dirname, '..', 'build');
app.use(express.static(mainAppPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(mainAppPath, 'index.html'));
});
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, '0.0.0.0', () => {
      console.log('----------------------------------------');
      console.log(`🚀 Server successfully started on port ${PORT}`);
      console.log('----------------------------------------');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

import cron from 'node-cron';
import User from '../models/userModel.js';

// Define your default values
const DEFAULT_SWIPE_COUNT = 10;
const DEFAULT_SUPERLIKE_COUNT = 1;

// Schedule a job to run at midnight every day
cron.schedule('0 0 * * *', async () => {
  try {
    console.log('⏰ Running daily swipe count reset...');

    const result = await User.updateMany(
      { status: 'active' },
      {
        $set: {
          swipeCount: DEFAULT_SWIPE_COUNT,
          superlikeCount: DEFAULT_SUPERLIKE_COUNT,
        },
      }
    );

    console.log(`✅ Swipe counts reset for ${result.modifiedCount} users`);
  } catch (err) {
    console.error('❌ Error resetting swipe counts:', err.message);
  }
});

import cron from 'node-cron';
import Match from '../models/Match.js';
import { sendNotification } from '../utils/sendNotification.js';

// Run daily at midnight
cron.schedule('0 0 * * *', async () => {
  console.log('[CRON] Checking for matches older than 30 days...');

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  try {
    const oldMatches = await Match.find({ createdAt: { $lte: thirtyDaysAgo } });

    for (const match of oldMatches) {
      const { user1, user2 } = match;

      const title = '💞 30 Days of Matching!';
      const body = `You've been matched for a month. Why not say hi again?`;
      const data = {
        tag: 'Match',
        matchId: match._id.toString(),
        senderId: user2.toString(),
      };

      const data2 = {
        tag: 'Match',
        matchId: match._id.toString(),
        senderId: user1.toString(),
      };

      // Notify both users
      await Promise.all([
        sendNotification(user1, 'matches', title, body, data),
        sendNotification(user2, 'matches', title, body, data2),
      ]);
    }

    console.log(`[CRON] Notified ${oldMatches.length * 2} users for old matches.`);
  } catch (error) {
    console.error('[CRON] Error notifying old matches:', error);
  }
});

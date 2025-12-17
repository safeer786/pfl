import admin from 'firebase-admin';
import User from '../models/userModel.js';
import NotificationSettings from '../models/notificationModel.js';
import Notification from '../models/userNotificationModel.js';

/**
 * Sends a Firebase notification and stores it in the database.
 * @param {String} userId - Recipient's MongoDB ID
 * @param {String} tag - Notification tag (e.g., 'Like', 'Match', 'Blog')
 * @param {String} title - Notification title
 * @param {String} body - Notification body
 * @param {Object} data - Additional data for navigation
 * @param {String} senderId - Optional sender ID
 */
export const sendNotification = async (
  userId,
  tag,
  title,
  body,
  data = {},
  senderId = null
) => {
  try {
    const [user, settings] = await Promise.all([
      User.findById(userId).select('fcmToken'),
      NotificationSettings.findOne({ user: userId }),
    ]);

    if (!user || !user.fcmToken) {
      console.log(`No user or FCM token for user: ${userId}`);
      return;
    }

    // Check user notification preference for the tag
    if (!settings || settings[tag.toLowerCase()] === false) {
      console.log(`Notifications for '${tag}' disabled for user ${userId}`);
      return;
    }

    // Prepare FCM payload
    const payload = {
      notification: {
        title,
        body,
      },
      data: {
        ...data,
        tag,
      },
      token: user.fcmToken,
    };

    // Send FCM notification
    const response = await admin.messaging().send(payload);
    console.log(`Notification sent to user ${userId}:`, response);

    // Save to DB
    await Notification.create({
      user: userId,
      sender: senderId,
      tag,
      title,
      body,
      data,
    });
  } catch (error) {
    console.error(`Error sending notification to user ${userId}:`, error);
  }
};

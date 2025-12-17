import mongoose from 'mongoose';

const notificationSettingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      unique: true,
      required: true,
    },
    matches: { type: Boolean, default: true },
    events: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const NotificationSettings = mongoose.model(
  'NotificationSettings',
  notificationSettingsSchema
);
export default NotificationSettings;

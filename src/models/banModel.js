import mongoose from 'mongoose';

const banSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    reason: {
      type: String,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    bannedAt: {
      type: Date,
      default: Date.now,
    },

    unbannedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

banSchema.statics.isUserBanned = async function (userId) {
  const ban = await this.findOne({ userId, isActive: true });
  return ban;
};

banSchema.statics.banUser = async function (userId, adminId, reason) {
  await this.updateMany(
    { userId, isActive: true },
    { isActive: false, unbannedAt: Date.now() }
  );

  return this.create({ userId, adminId, reason, isActive: true });
};

banSchema.statics.unbanUser = async function (userId, adminId, reason) {
  return this.findOneAndUpdate(
    { userId, isActive: true },
    { isActive: false, unbannedAt: Date.now(), reason },
    { new: true }
  );
};

export const Ban = mongoose.model('Ban', banSchema);

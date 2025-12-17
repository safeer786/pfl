import mongoose from 'mongoose';

const blockedUserSchema = new mongoose.Schema({
  blockerUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  blockedUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
});

blockedUserSchema.index(
  { blockerUserId: 1, blockedUserId: 1 },
  { unique: true }
);

const BlockedUser = mongoose.model('BlockedUser', blockedUserSchema);

export default BlockedUser;

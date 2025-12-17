import mongoose from 'mongoose';

const rewindSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rewindedUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: ['Lover', 'BFF', 'Travel Buddy'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'used', 'expired'],
      default: 'pending',
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

rewindSchema.index({ userId: 1, rewindedUserId: 1, status: 1 });

const Rewind = mongoose.model('Rewind', rewindSchema);
export default Rewind;

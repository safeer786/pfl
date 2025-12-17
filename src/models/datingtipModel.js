import mongoose from 'mongoose';

const datingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    coverImageUrl: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export const DatingTip = mongoose.model('DatingTip', datingSchema);

import mongoose from 'mongoose';

const musicSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['Lover', 'BFF', 'Travel Buddy'],
      required: true,
    },
    fileUrl: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Music', musicSchema);

import mongoose from 'mongoose';

const matchmakerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    bannerImage: {
      type: String,
      required: true,
    },
    externalLinks: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: 'matchmaker',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Matchmaker', matchmakerSchema);

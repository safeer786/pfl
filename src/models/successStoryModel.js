import mongoose from 'mongoose';

const successStorySchema = new mongoose.Schema(
  {
    match: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Match',
      required: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    videoUrl: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    status: {
      type: String,
    },
    reviewedAt: {
      type: Date,
    },

  },
  { timestamps: true }
);

const SuccessStory = mongoose.model('SuccessStory', successStorySchema);
export default SuccessStory;

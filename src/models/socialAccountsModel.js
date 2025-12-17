import mongoose from 'mongoose';

const SocialAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    platform: { type: String, enum: ['facebook', 'instagram'], required: true },
    displayName: { type: String, required: true },
    username: { type: String },
    profileUrl: { type: String },
  },
  { timestamps: true }
);

const SocialAccounts = mongoose.model('SocialAccount', SocialAccountSchema);
export default SocialAccounts;

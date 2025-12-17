import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    likedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['liked', 'disliked', 'superlike'],
      required: true,
    },
    category: {
      type: String,
      enum: ['Lover', 'BFF', 'Travel Buddy'],
      required: true,
    },
    matched: {
      type: Boolean,
      default: false,
    },
    hidden: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

likeSchema.index({ user: 1, likedUser: 1 }, { unique: true });

likeSchema.pre('save', function (next) {
  if (this.user.toString() === this.likedUser.toString()) {
    throw new Error('User cannot swipe on themselves');
  }
  next();
});

const Like = mongoose.model('Like', likeSchema);
export default Like;

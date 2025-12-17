import mongoose from 'mongoose';

const userSocialConnectionsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  isSpotifyConnected: { type: Boolean, default: false },
  isYouTubeConnected: { type: Boolean, default: false },
  isInstagramConnected: { type: Boolean, default: false },
  isFacebookConnected: { type: Boolean, default: false },
});

const UserSocialConnections = mongoose.model(
  'UserSocialConnections',
  userSocialConnectionsSchema
);
export default UserSocialConnections;

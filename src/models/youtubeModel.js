import mongoose from 'mongoose';

const YouTubeChannelSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  channelName: { type: String, required: true },
  channelUrl: { type: String, required: true },
  channelProfileUrl: { type: String },
});

const YoutubeChannels = mongoose.model('YouTubeChannel', YouTubeChannelSchema);

export default YoutubeChannels;

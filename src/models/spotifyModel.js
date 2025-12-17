import mongoose from 'mongoose';

const SpotifyArtistSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  artistName: { type: String, required: true },
  artistProfileUrl: { type: String },
  artistImage: { type: String },
});

const SpotifyArtists = mongoose.model('SpotifyArtist', SpotifyArtistSchema);
export default SpotifyArtists;

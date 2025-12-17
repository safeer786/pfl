import SpotifyArtist from '../models/spotifyModel.js';
import axios from 'axios';
import QueryString from 'qs';
import UserSocialConnections from '../models/socialConnectionsModel.js';
import YoutubeChannels from '../models/youtubeModel.js';
import SocialAccounts from '../models/socialAccountsModel.js';
import dotenv from 'dotenv';
import User from '../models/userModel.js';
import jwt from 'jsonwebtoken';

dotenv.config();

export const spotifyCallback = async (req, res) => {
  try {
    const code = req.query.code;
    const state = req.query.state;
    const accessToken = await getUserAccessToken(code);
    await getUsersArtist(state, accessToken);
    await UserSocialConnections.findOneAndUpdate(
      { userId: state },
      { isSpotifyConnected: true },
      { upsert: true, new: true }
    );

    res.redirect('https://laarsol.com/api/social/check');
  } catch (error) {
    console.log('🚀 ~ spotifyCallback ~ error:', error);
    res.status(500).json({ error: 'Failed to extract parameters' });
  }
};
const getUsersArtist = async (user_id, accessToken) => {
  try {
    const url = 'https://api.spotify.com/v1/me/following?type=artist&limit=4';
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const artists = response.data.artists.items;
    if (!artists.length) {
      console.log('No artists found.');
      return;
    }

    const existingArtists = await SpotifyArtist.find({
      userId: user_id,
      artistName: { $in: artists.map((artist) => artist.name) },
    }).select('artistName');

    const existingArtistNames = existingArtists.map((a) => a.artistName);

    const newArtists = artists
      .filter((artist) => !existingArtistNames.includes(artist.name))
      .map((artist) => ({
        userId: user_id,
        artistName: artist.name,
        artistProfileUrl: artist.href,
        artistImage: artist.images.length > 0 ? artist.images[0].url : null,
      }));

    if (newArtists.length > 0) {
      await SpotifyArtist.insertMany(newArtists);
    }
  } catch (error) {
    console.error(
      'Error fetching Spotify artists:',
      error.response?.data || error.message
    );
  }
};

const getUserAccessToken = async (code) => {
  const tokenData = QueryString.stringify({
    grant_type: 'authorization_code',
    code: code,
    redirect_uri: process.env.REDIRECT_URI,
    client_id: process.env.CLIENT_ID,
    client_secret: process.env.CLIENT_SECRET,
  });

  const tokenResponse = await axios.post(
    'https://accounts.spotify.com/api/token',
    tokenData,
    {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }
  );
  const { access_token, refresh_token, expires_in } = tokenResponse.data;
  return access_token;
};

export const getSocialConnections = async (req, res) => {
  try {
    const userId = req.user._id;

    let socialConnections = await UserSocialConnections.findOne({ userId });
    if (!socialConnections) {
      socialConnections = await UserSocialConnections.create({ userId });
    }

    const spotifyArtists = await SpotifyArtist.find({ userId });
    const youtubeChannels = await YoutubeChannels.find({ userId });
    const instagramAccount = await SocialAccounts.findOne({
      userId,
      platform: 'instagram',
    });
    const facebookAccount = await SocialAccounts.findOne({
      userId,
      platform: 'facebook',
    });

    const isSpotifyConnected = spotifyArtists.length > 0;
    const isYouTubeConnected = youtubeChannels.length > 0;
    const isInstagramConnected = !!instagramAccount;
    const isFacebookConnected = !!facebookAccount;

    if (
      isSpotifyConnected ||
      isYouTubeConnected ||
      isInstagramConnected ||
      isFacebookConnected
    ) {
      await UserSocialConnections.findOneAndUpdate(
        { userId },
        {
          isSpotifyConnected:
            isSpotifyConnected || socialConnections.isSpotifyConnected,
          isYouTubeConnected:
            isYouTubeConnected || socialConnections.isYouTubeConnected,
          isInstagramConnected:
            isInstagramConnected || socialConnections.isInstagramConnected,
          isFacebookConnected:
            isFacebookConnected || socialConnections.isFacebookConnected,
        },
        { new: true }
      );
    }

    res.status(200).json({
      isSpotifyConnected,
      isYouTubeConnected,
      isInstagramConnected,
      isFacebookConnected,
      spotifyArtists,
      youtubeChannels,
      instagramAccount,
      facebookAccount,
    });
  } catch (error) {
    console.error('Error fetching social connections:', error);
    res.status(500).json({ error: 'Failed to fetch social connections' });
  }
};

export const saveSocialConnections = async (req, res) => {
  try {
    const userId = req.user._id;
    const { instagram, facebook, youtube } = req.body;

    if (!instagram && !facebook && !youtube) {
      return res.status(400).json({ error: 'No social connections provided' });
    }

    if (instagram) {
      await SocialAccounts.findOneAndUpdate(
        { userId, platform: 'instagram' },
        {
          displayName: instagram.displayName,
          profileUrl: instagram.profileUrl,
        },
        { upsert: true, new: true }
      );

      await UserSocialConnections.findOneAndUpdate(
        { userId },
        { isInstagramConnected: true },
        { upsert: true, new: true }
      );
    }

    if (facebook) {
      await SocialAccounts.findOneAndUpdate(
        { userId, platform: 'facebook' },
        { displayName: facebook.displayName, profileUrl: facebook.profileUrl },
        { upsert: true, new: true }
      );

      await UserSocialConnections.findOneAndUpdate(
        { userId },
        { isFacebookConnected: true },
        { upsert: true, new: true }
      );
    }
    if (youtube && Array.isArray(youtube.channels)) {
      const youtubePromises = youtube.channels.map((channel) =>
        YoutubeChannels.findOneAndUpdate(
          { userId, channelName: channel.channelName },
          {
            channelName: channel.channelName,
            channelUrl: channel.profileUrl,
            channelProfileUrl: channel.profileUrl,
          },
          { upsert: true, new: true }
        )
      );

      await Promise.all(youtubePromises);

      await UserSocialConnections.findOneAndUpdate(
        { userId },
        { isYouTubeConnected: true },
        { upsert: true, new: true }
      );
    }

    res
      .status(200)
      .json({ message: 'Social connections updated successfully' });
  } catch (error) {
    console.error(`Error saving connection:`, error);
    res.status(500).json({ error: `Failed to save connection` });
  }
};

export const connectInstagram = async (req, res, next) => {
  try {
    const { code, state } = req.query;
    const userId = state;
    console.log(req.query);
    console.log('code,state', code, state);
    if (!code) {
      return res.status(400).json({ message: 'Missing access code!' });
    }
    const tokenResponse = await axios.post(
      'https://api.instagram.com/oauth/access_token',
      new URLSearchParams({
        client_id: process.env.INSTAGRAM_CLIENT_ID,
        client_secret: process.env.INSTAGRAM_CLIENT_SECRET,
        grant_type: 'authorization_code',
        redirect_uri: 'https://laarsol.com/api/spotify/connectInstagram',
        code: code,
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
    const { access_token, user_id } = tokenResponse.data;
    console.log('State parameter:', state); //represents user_id of ur db
    console.log('access_token,user_id', access_token, user_id);
    // Return success response
    const userResponse = await axios.get(`https://graph.instagram.com/me`, {
      params: {
        fields: 'id,username',
        access_token,
      },
    });
    const { username } = userResponse.data;
    const profileUrl = `https://www.instagram.com/${username}`;

    if (state == -1) {
      const user = await User.findOne({ uid: user_id });
      if (user) {
        await SocialAccounts.findOneAndUpdate(
          { userId: user._id, platform: 'instagram' },
          { displayName: username, profileUrl },
          { upsert: true, new: true }
        );

        await UserSocialConnections.findOneAndUpdate(
          { userId: user._id },
          { isInstagramConnected: true },
          { upsert: true, new: true }
        );

        res.redirect(`https://laarsol.com/api/social/check?uid=${user_id}`);
        return;
      } else {
        res.redirect(`https://laarsol.com/api/social/check?uid=${user_id}`);
        return;
      }
    }

    await SocialAccounts.findOneAndUpdate(
      { userId, platform: 'instagram' },
      { displayName: username, profileUrl },
      { upsert: true, new: true }
    );

    await UserSocialConnections.findOneAndUpdate(
      { userId },
      { isInstagramConnected: true },
      { upsert: true, new: true }
    );

    res.redirect('https://laarsol.com/api/social/check');
  } catch (error) {
    console.log('🚀 ~ InstagramCallback ~ error:', error);
    res.status(500).json({ error: 'Failed to extract parameters' });
  }
};

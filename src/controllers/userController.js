import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/userModel.js';
import models from '../models/preferencesModel.js';
const { Preferences, LoveQuestion } = models;
import Match from '../models/matchModel.js';
import Like from '../models/likeModel.js';
import { parseArray } from '../utils/helper.js';
import { PrivacyPolicy, TermsAndConditions } from '../models/settingsModel.js';
import mongoose from 'mongoose';
import calculateProfileCompletion from '../utils/profileUtils.js';
import YoutubeChannels from '../models/youtubeModel.js';
import SocialAccounts from '../models/socialAccountsModel.js';
import SpotifyArtists from '../models/spotifyModel.js';
import Report from '../models/reportModel.js';
import BlockedUser from '../models/blockedUserModel.js';
import filterModel from '../models/filterModel.js';
import transformUrlsToCDN from '../utils/cdnUtils.js';
import {
  createUserInFirebase,
  generateShortLinkForArtist,
} from '../utils/helper.js';
import NotificationSettings from '../models/notificationModel.js';

export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      gender,
      age,
      dob,
      location,
      connectionGoal,
      bio,
      aboutMe,
      dealMatch,
      preferredGender,
      hopingToFind,
      profession,
      religion,
      smoking,
      drinking,
      category,
      uid,
      currentLocation,
      politicalAffliation,
      income,
      relationshipStatus,
      havingKids,
      wantKids,
      visitCountry,
      visitCity,
      dateTo,
      dateFrom,
      provider,
      images,
      video,
    } = req.body;

    const parsedHopingToFind = parseArray(hopingToFind);
    const formattedHopingToFind = parsedHopingToFind
      .map((item) =>
        typeof item === 'string' ? item.trim() : item.title?.trim()
      )
      .filter(Boolean);

    const selectedPets = parseArray(req.body.selectedPets);
    const selectedInterests = parseArray(req.body.selectedInterests);
    const selectedCauses = parseArray(req.body.selectedCauses);
    const favoriteSports = parseArray(req.body.favoriteSports);
    const selectedConnectionTypes = parseArray(req.body.selectedConnectionTypes);
    const selectedCurrentRelationshipStatuses = parseArray(req.body.selectedCurrentRelationshipStatuses);
    const selectedFamilyPlanningOptions = parseArray(req.body.selectedFamilyPlanningOptions);
    const selectedValuesInAPerson = parseArray(req.body.selectedValuesInAPerson);
    const selectedReligions = parseArray(req.body.selectedReligions);
    const selectedPolitics = parseArray(req.body.selectedPolitics);
    const selectedLanguages = parseArray(req.body.selectedLanguages);
    const selectedCommunicationStyles = parseArray(req.body.selectedCommunicationStyles);
    const selectedDietPreferences = parseArray(req.body.selectedDietPreferences);
    const selectedSocialMediaHabits = parseArray(req.body.selectedSocialMediaHabits);
    const selectedSleepPatterns = parseArray(req.body.selectedSleepPatterns);
    const selectedCovidVaccines = parseArray(req.body.selectedCovidVaccines);
    
    const showTag = req.body.showTag === 'true' || req.body.showTag === true;

    const selectedPrompts =
      parseArray(req.body.selectedPrompts)
        ?.map((prompt) => ({
          prompt: prompt.promptId,
          response: prompt.response?.trim(),
        }))
        .filter((p) => p.prompt) || [];

    const lastLoveQuestion = await LoveQuestion.findOne()
      .sort({ _id: -1 })
      .lean();

    const lastQuestionId = lastLoveQuestion?._id?.toString() || null;
    const selectedLoveQuestions =
      req.body.selectedLoveQuestions
        ?.map((q) => ({
          id: q.id,
          title: q.title,
          questionImage:
            q.id === lastQuestionId && req.files?.['questionImage']?.[0]
              ? req.files['questionImage'][0].uploadUrl
              : q.questionImage?.trim() || null,
        }))
        .filter((q) => q.id) || [];

    const selectedQuestions =
      req.body.selectedQuestions
        ?.map((q) => ({
          customQuestion: q.customQuestion?.trim(),
        }))
        .filter((q) => q.customQuestion) || [];

    let parsedLocation = Array.isArray(currentLocation)
      ? currentLocation
      : parseArray(currentLocation);
    if (
      !parsedLocation ||
      !Array.isArray(parsedLocation) ||
      parsedLocation.length !== 2
    ) {
      return res.status(400).json({
        message:
          'Invalid currentLocation format. It must be an array [longitude, latitude].',
      });
    }
    const geoLocation = {
      type: 'Point',
      coordinates: [
        parseFloat(parsedLocation[0]),
        parseFloat(parsedLocation[1]),
      ],
    };
    const imageUrls = parseArray(images).filter(
      (url) => typeof url === 'string' && url.trim()
    );
    const transformedImageUrls = transformUrlsToCDN(imageUrls);
    console.log('transformedImageUrls', transformedImageUrls);
    const videoUrl =
      typeof video === 'string'
        ? video.trim()
        : Array.isArray(video)
        ? video[0]?.trim()
        : null;
    const transformedVideoUrl = transformUrlsToCDN(videoUrl);
    console.log('transformedVideoUrl', transformedVideoUrl);

    const privateImageUrls = parseArray(req.body.privateImages).filter(
      (url) => typeof url === 'string' && url.trim()
    );
    const transformedPrivateImageUrls = transformUrlsToCDN(privateImageUrls);
    console.log('transformedPrivateImageUrls', transformedPrivateImageUrls);
    const privateVideoUrl =
      typeof req.body.privateVideo === 'string'
        ? req.body.privateVideo.trim()
        : Array.isArray(req.body.privateVideo)
        ? req.body.privateVideo[0]?.trim()
        : null;
    const transformedPrivateVideoUrl = transformUrlsToCDN(privateVideoUrl);
    console.log('transformedPrivateVideoUrl', transformedPrivateVideoUrl);
    const newUser = new User({
      name: name.trim(),
      uid,
      email: email?.toLowerCase().trim() || undefined,
      phone: phone && phone.trim() ? phone.trim() : undefined,
      gender,
      age,
      dob,
      location,
      language: 'English',
      currentLocation: geoLocation,
      connectionGoal,
      selectedPets,
      selectedInterests,
      selectedCauses,
      favoriteSports,
      selectedConnectionTypes,
      selectedCurrentRelationshipStatuses,
      selectedFamilyPlanningOptions,
      bio,
      havingKids,
      wantKids,
      relationshipStatus,
      aboutMe,
      dealMatch,
      selectedValuesInAPerson,
      selectedReligions,
      selectedPolitics,
      selectedLanguages,
      selectedCommunicationStyles,
      selectedDietPreferences,
      selectedSocialMediaHabits,
      selectedSleepPatterns,
      selectedCovidVaccines,
      selectedLoveQuestions,
      selectedPrompts,
      selectedQuestions,
      preferredGender,
      politicalAffliation,
      hopingToFind: formattedHopingToFind,
      profession: {
        jobTitle: profession || null,
        incomeRange: income || null,
      },
      visitCountry,
      visitCity,
      dateTo,
      dateFrom,
      religion,
      smoking,
      drinking,
      category,
      showTag,
      provider,
      images: transformedImageUrls,
      video: transformedVideoUrl,
      privateImages: transformedPrivateImageUrls,
      privateVideo: transformedPrivateVideoUrl,
    });

    if (!newUser.phone) delete newUser.phone;
    if (!newUser.email) delete newUser.email;
    const accessToken = jwt.sign(
      { id: newUser._id, uid: newUser.uid },
      process.env.JWT_SECRET,
      { expiresIn: '15d' }
    );

    await newUser.save();
    const profileCompletion = calculateProfileCompletion(newUser);
    await generateShortLinkForArtist(newUser._id);
    await createUserInFirebase(newUser._id, newUser.name, newUser.profileImage);
    res.status(201).json({
      message: 'User registered successfully!',
      user: newUser,
      user_id: newUser._id,
      token: accessToken,
      profileCompletion,
    });
  } catch (error) {
    console.error('Error in registerUser:', error);
    res
      .status(500)
      .json({ message: 'Internal server error. Please try again later.' });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { uid } = req.body;

    const user = await User.findOne({ uid });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const token = jwt.sign(
      { id: user._id, uid: user.uid },
      process.env.JWT_SECRET,
      { expiresIn: '15d' }
    );

    res.status(200).json({ user, token });
  } catch (error) {
    console.error('Error in loginUser:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
export const enableBiometric = async (req, res) => {
  try {
    const { id } = req.user;
    const { publicGenerateKey } = req.body;

    if (!publicGenerateKey) {
      return res.status(400).json({ message: 'publicGenerateKey is required' });
    }

    const user = await User.findByIdAndUpdate(
      id,
      {
        biometricEnabled: true,
        biometricKey: publicGenerateKey,
      },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      message: 'Biometric enabled successfully',
      biometricEnabled: user.biometricEnabled,
      biometricKey: user.biometricKey,
      userId: user._id,
    });
  } catch (error) {
    console.error('Error in enableBiometric:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const loginBiometric = async (req, res) => {
  try {
    const { publicGenerateKey } = req.query;

    if (!publicGenerateKey) {
      return res.status(400).json({ message: 'publicGenerateKey is required' });
    }

    const user = await User.findOne({
      biometricKey: publicGenerateKey,
      biometricEnabled: true,
    });

    if (!user) {
      return res.status(401).json({ message: 'Biometric login failed' });
    }

    const token = jwt.sign(
      { id: user._id, uid: user.uid },
      process.env.JWT_SECRET,
      { expiresIn: '15d' }
    );

    res.status(200).json({
      message: 'Login successful with biometric',
      user,
      token,
    });
  } catch (error) {
    console.error('Error in loginBiometric:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const disableBiometric = async (req, res) => {
  try {
    const { id } = req.user;
    const user = await User.findByIdAndUpdate(
      id,
      {
        biometricEnabled: false,
        biometricKey: null,
      },
      { new: true }
    );

    res.status(200).json({
      message: 'Biometric disabled successfully',
      biometricEnabled: false,
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getNearbyUsers = async (req, res) => {
  try {
    const userId = req.user.id;
    const { coordinates } = req.user.currentLocation;
    const [longitude, latitude] = coordinates.map(Number);
    const { connectionGoal } = req.user;

    const filter = await filterModel.findOne({ userId }).lean();
    const {
      maxDistance,
      gender,
      verified,
      interests,
      ageRange = {},
      language,
      relationshipGoals,
      religion,
      profession,
      smoking,
      drinking,
      havingKids,
      wantKids,
      location,
      height,
    } = filter || {};

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Step 1: Get interacted, reported, hidden, blocked user IDs in parallel
    const [likes, matches, reports, hiddens, blocks] = await Promise.all([
      Like.find({ user: userId }).select('likedUser').lean(),
      Match.find({ $or: [{ user1: userId }, { user2: userId }] })
        .select('user1 user2')
        .lean(),
      Report.find({ reporterUserId: userId }).select('reportedUserId').lean(),
      Like.find({ user: userId, hidden: true }).select('likedUser').lean(),
      BlockedUser.find({ blockerUserId: userId })
        .select('blockedUserId')
        .lean(),
    ]);

    const interactedUserIds = new Set([
      ...likes.map((l) => l.likedUser.toString()),
      ...matches.map((m) =>
        m.user1.toString() === userId ? m.user2.toString() : m.user1.toString()
      ),
      ...reports.map((r) => r.reportedUserId.toString()),
      ...hiddens.map((h) => h.likedUser.toString()),
      ...blocks.map((b) => b.blockedUserId.toString()),
    ]);

    // Step 2: Build Mongo query
    const query = {
      _id: { $ne: userId, $nin: Array.from(interactedUserIds) },
      connectionGoal,
      status: 'active',
    };

    if (gender) query.gender = gender;
    if (verified === true) query.verified = true;

    const minAge = Number(ageRange.min);
    const maxAge = Number(ageRange.max);

    if (!isNaN(minAge) || !isNaN(maxAge)) {
      query.age = {};
      if (!isNaN(minAge)) query.age.$gte = minAge;
      if (!isNaN(maxAge)) query.age.$lte = maxAge;
    }
    // Fixed height filter logic
    if (height?.min != null && height?.max != null) {
      query.height = {
        $gte: Number(height.min),
        $lte: Number(height.max),
      };
    }

    if (language && language !== 'all') {
      query.language = language;
    }

    if (Array.isArray(interests) && interests.length > 0) {
      query.selectedInterests = {
        $in: interests.map((id) =>
          mongoose.Types.ObjectId.isValid(id)
            ? new mongoose.Types.ObjectId(id)
            : id
        ),
      };
    }

    // New lifestyle filters
    if (Array.isArray(relationshipGoals) && relationshipGoals.length > 0) {
      query.hopingToFind = {
        $elemMatch: {
          $in: relationshipGoals.map((goal) => new RegExp(goal, 'i')),
        },
      };
    }

    if (religion) query.religion = religion;
    if (profession?.jobTitle)
      query['profession.jobTitle'] = profession.jobTitle;
    if (profession?.incomeRange)
      query['profession.incomeRange'] = profession.incomeRange;
    if (smoking) query.smoking = smoking;
    if (drinking) query.drinking = drinking;
    if (havingKids) query.havingKids = havingKids;
    if (wantKids) query.wantKids = wantKids;
    if (location) query.location = location;

    // Geolocation: only if NOT using globalLocationAccess
    if (maxDistance) {
      query.currentLocation = {
        $geoWithin: {
          $centerSphere: [
            [longitude, latitude],
            (maxDistance * 1609.34) / 6378137, // meters to radians
          ],
        },
      };
    }

    // Step 3: Fetch users
    const [users, totalUsers] = await Promise.all([
      User.find(query)
        .select('-password')
        .skip(skip)
        .limit(limit)
        .populate([
          { path: 'selectedPets', select: 'name image' },
          { path: 'selectedInterests', select: 'name image' },
          { path: 'selectedCauses', select: 'name' },
          { path: 'favoriteSports', select: 'name image' },
          { path: 'selectedValuesInAPerson', select: 'name' },
          { path: 'selectedLoveQuestions', select: 'title questionImage' },
          {
            path: 'selectedPrompts',
            populate: { path: 'prompt', select: 'question' },
          },
          {
            path: 'preferences',
            select:
              'interests causes valuesInAPerson loveQuestions prompts pets sports',
            strictPopulate: false,
          },
        ])
        .lean(),
      User.countDocuments(query),
    ]);

    if (users.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No new users available to swipe.',
        users: [],
        pagination: {
          currentPage: page,
          totalPages: 0,
          totalUsers: 0,
          hasMore: false,
        },
      });
    }

    // Step 4: Add Spotify, YouTube, and Social info
    const userIds = users.map((u) => u._id);
    const [spotify, youtube, social] = await Promise.all([
      SpotifyArtists.find({ userId: { $in: userIds } }).lean(),
      YoutubeChannels.find({ userId: { $in: userIds } }).lean(),
      SocialAccounts.find({ userId: { $in: userIds } }).lean(),
    ]);

    const enrichedUsers = users.map((user) => {
      const uid = user._id.toString();
      const spotifyData = spotify
        .filter((s) => s.userId.toString() === uid)
        .slice(0, 4);
      const youtubeData = youtube.filter((y) => y.userId.toString() === uid);
      const socialData = social.filter((s) => s.userId.toString() === uid);

      if (Array.isArray(user.selectedPrompts)) {
        user.selectedPrompts = user.selectedPrompts.map(
          ({ prompt, response, _id }) => ({
            _id,
            question: prompt?.question,
            response,
          })
        );
      }

      return {
        ...user,
        spotifyData: spotifyData.length ? spotifyData : null,
        youtubeChannels: youtubeData.length ? youtubeData : null,
        socialAccounts: socialData.length ? socialData : null,
      };
    });

    res.status(200).json({
      success: true,
      users: enrichedUsers,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        hasMore: page * limit < totalUsers,
      },
    });
  } catch (error) {
    console.error('getNearbyUsers error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getNearbyUsers1 = async (req, res) => {
  try {
    const userId = req.user.id;
    const connectionGoal = req.user.connectionGoal;
    const { coordinates } = req.user.currentLocation;
    const longitude = parseFloat(coordinates[0]);
    const latitude = parseFloat(coordinates[1]);

    const userFilter = await filterModel.findOne({ userId: userId }).lean();
    const filterValues = userFilter || {};

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    if (filterValues.maxDistance && filterValues.maxDistance < 0) {
      return res.status(400).json({
        message: 'maxDistance must be greater than or equal 0',
      });
    }

    const interactions = await Like.find({
      user: userId,
    }).select('likedUser');

    const matches = await Match.find({
      $or: [{ user1: userId }, { user2: userId }],
    }).select('user1 user2');

    const interactedUserIds = new Set(
      interactions.map(({ likedUser }) => likedUser.toString())
    );
    matches.forEach(({ user1, user2 }) => {
      interactedUserIds.add(
        user1.toString() === userId ? user2.toString() : user1.toString()
      );
    });

    const reportedUsers = await Report.find({
      reporterUserId: userId,
    }).select('reportedUserId');

    const reportedUserIds = reportedUsers.map(
      (report) => report.reportedUserId
    );

    // Get hidden users
    const hiddenInteractions = await Like.find({
      user: userId,
      hidden: true,
    }).select('likedUser');

    const hiddenUserIds = hiddenInteractions.map((interaction) =>
      interaction.likedUser.toString()
    );

    // Get blocked users
    const blockedUsers = await BlockedUser.find({
      blockerUserId: userId,
    }).select('blockedUserId');

    const blockedUserIds = blockedUsers.map((block) =>
      block.blockedUserId.toString()
    );

    let query = {
      _id: {
        $ne: userId,
        $nin: [
          ...interactedUserIds,
          ...reportedUserIds,
          ...hiddenUserIds,
          ...blockedUserIds,
        ],
      },
      connectionGoal,
      status: 'active',
    };

    const hasValidMin =
      filterValues.ageRange?.min !== undefined &&
      !isNaN(Number(filterValues.ageRange.min));
    const hasValidMax =
      filterValues.ageRange?.max !== undefined &&
      !isNaN(Number(filterValues.ageRange.max));

    if (hasValidMin || hasValidMax) {
      query.age = {};
      if (hasValidMin) query.age.$gte = Number(filterValues.ageRange.min);
      if (hasValidMax) query.age.$lte = Number(filterValues.ageRange.max);
    }

    console.log('Query', query);
    // Apply location filter if maxDistance exists
    if (filterValues.maxDistance) {
      const maxDistanceInMeters = filterValues.maxDistance * 1609.34;
      query.currentLocation = {
        $geoWithin: {
          $centerSphere: [[longitude, latitude], maxDistanceInMeters / 6378137],
        },
      };
    }

    if (filterValues.gender) {
      query.gender = filterValues.gender;
    }
    if (typeof filterValues.verified === 'boolean' && filterValues.verified) {
      query.verified = true;
    }

    if (
      Array.isArray(filterValues.interests) &&
      filterValues.interests.length > 0
    ) {
      query.selectedInterests = {
        $in: filterValues.interests.map((id) => {
          if (typeof id === 'string' && mongoose.Types.ObjectId.isValid(id)) {
            return new mongoose.Types.ObjectId(id);
          }
          return id;
        }),
      };
    }

    if (filterValues.language && filterValues.language !== 'all') {
      query.language = filterValues.language;
    }

    const totalUsers = await User.countDocuments(query);
    const totalPages = Math.ceil(totalUsers / limit);

    let nearbyUsers = await User.find(query)
      .populate('selectedPets', 'name image')
      .populate('selectedInterests', 'name image')
      .populate('selectedCauses', 'name')
      .populate('favoriteSports', 'name image')
      .populate('selectedValuesInAPerson', 'name')
      .populate('selectedLoveQuestions', 'title questionImage')
      .populate({
        path: 'selectedPrompts',
        populate: {
          path: 'prompt',
          model: 'Prompt',
          select: 'question',
        },
      })
      .populate({
        path: 'preferences',
        select:
          'interests causes valuesInAPerson loveQuestions prompts pets sports',
        strictPopulate: false,
      })
      .select('-password')
      .skip(skip)
      .limit(limit)
      .lean();

    if (!Array.isArray(nearbyUsers) || nearbyUsers.length === 0) {
      return res.status(200).json({
        success: true,
        message: `No new users available to swipe.`,
        users: [],
        pagination: {
          currentPage: page,
          totalPages: totalPages,
          totalUsers: totalUsers,
          hasMore: page < totalPages,
        },
      });
    }

    const userIds = nearbyUsers.map((user) => user._id);

    const [spotifyArtists, youtubeChannels, socialAccounts] = await Promise.all(
      [
        SpotifyArtists.find({ userId: { $in: userIds } }).lean(),
        YoutubeChannels.find({ userId: { $in: userIds } }).lean(),
        SocialAccounts.find({ userId: { $in: userIds } }).lean(),
      ]
    );

    nearbyUsers = nearbyUsers.map((user) => {
      const spotifyData = spotifyArtists
        .filter((spot) => spot.userId.toString() === user._id.toString())
        .slice(0, 4);

      const youtubeData = youtubeChannels.filter(
        (channel) => channel.userId.toString() === user._id.toString()
      );
      const socialMedia = socialAccounts.filter(
        (account) => account.userId.toString() === user._id.toString()
      );

      return {
        ...user,
        youtubeChannels: youtubeData.length ? youtubeData : null,
        socialAccounts: socialMedia.length ? socialMedia : null,
        spotifyData: spotifyData ? spotifyData : null,
      };
    });

    nearbyUsers.forEach((user) => {
      if (user.selectedPrompts) {
        user.selectedPrompts = user.selectedPrompts.map(
          ({ prompt, response, _id }) => ({
            _id,
            question: prompt?.question,
            response,
          })
        );
      }
    });

    res.status(200).json({
      success: true,
      users: nearbyUsers,
      pagination: {
        currentPage: page,
        totalPages: totalPages,
        totalUsers: totalUsers,
        hasMore: page < totalPages,
      },
    });
  } catch (error) {
    console.error('Error fetching nearby users:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
export const getPreferences = async (req, res) => {
  try {
    const preferences = await Preferences.findOne()
      .populate({
        path: 'connectionTypes',
        transform: (doc) => {
          if (doc.category === 'DATING/LOVE')
            return { ...doc._doc, category: 'LOVER' };
          if (doc.category === 'TRAVEL BUDDY')
            return { ...doc._doc, category: 'TRAVEL_BUDDY' };
          return doc;
        },
      })
      .populate('interests')
      .populate('causes')
      .populate('valuesInAPerson')
      .populate('loveQuestions')
      .populate('prompts')
      .populate('pets')
      .populate('sports')
      .populate('currentRelationshipStatuses')
      .populate('familyPlanningOptions')
      //========== NEW POPULATES START ==========
      .populate('religions')
      .populate('politics')
      .populate('languages')
      .populate('communicationStyles')
      .populate('dietPreferences')
      .populate('socialMediaHabits')
      .populate('sleepPatterns')
      .populate('covidVaccines')
      .populate('myersBriggsTypes')
      .populate('typeABPersonalities')
      .populate('fourTemperaments')
      .populate('loveLanguages')
      .populate('lifestyleOptions')
      .populate('cannabisTypes')
      .populate('cannabisPreferences')
      .populate('substanceOptions')
      .populate('drinkingHabits')
      .populate('smokingHabits')
      .populate('exploreInterests')
      .populate('hopingToFindOptions')
      ;

    if (!preferences) {
      return res.status(404).json({ message: 'Preferences not found' });
    }

    const groupedConnectionTypes = {
      LOVER: preferences.connectionTypes.filter(
        (item) => item.category === 'LOVER'
      ),
      BFF: preferences.connectionTypes.filter(
        (item) => item.category === 'BFF'
      ),
      TRAVEL_BUDDY: preferences.connectionTypes.filter(
        (item) => item.category === 'TRAVEL_BUDDY'
      ),
    };
    const groupedLoveLanguages = {
      primary: preferences.loveLanguages.filter((lang) => lang.type === 'primary'),
      secondary: preferences.loveLanguages.filter((lang) => lang.type === 'secondary'),
    };
    const groupedSubstanceOptions = {
      numberOfTypes: preferences.substanceOptions.filter(
        (option) => option.type === 'numberOfTypes'
      ),
      preferences: preferences.substanceOptions.filter(
        (option) => option.type === 'preference'
      ),
    };

    const response = {
      ...preferences._doc,
      connectionTypes: groupedConnectionTypes,
      loveLanguages: groupedLoveLanguages,
      substanceOptions: groupedSubstanceOptions,
      hopingToFindOptions: preferences.hopingToFindOptions,
    };

    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// export const getPreferences = async (req, res) => {
//   try {
//     const preferences = await Preferences.findOne()
//       .populate({
//         path: 'connectionTypes',
//         transform: (doc) => {
//           if (doc.category === 'DATING/LOVE')
//             return { ...doc._doc, category: 'LOVER' };
//           if (doc.category === 'TRAVEL BUDDY')
//             return { ...doc._doc, category: 'TRAVEL_BUDDY' };
//           return doc;
//         },
//       })
//       .populate('interests')
//       .populate('causes')
//       .populate('valuesInAPerson')
//       .populate('loveQuestions')
//       .populate('prompts')
//       .populate('pets')
//       .populate('sports')
//       .populate('currentRelationshipStatuses')
//       .populate('familyPlanningOptions');
    

//     if (!preferences) {
//       return res.status(404).json({ message: 'Preferences not found' });
//     }
//     const groupedConnectionTypes = {
//       LOVER: preferences.connectionTypes.filter(
//         (item) => item.category === 'LOVER'
//       ),
//       BFF: preferences.connectionTypes.filter(
//         (item) => item.category === 'BFF'
//       ),
//       TRAVEL_BUDDY: preferences.connectionTypes.filter(
//         (item) => item.category === 'TRAVEL_BUDDY'
//       ),
//     };

//     const response = {
//       ...preferences._doc,
//       connectionTypes: groupedConnectionTypes,
//     };

//     res.status(200).json(response);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

export const logoutUser = async (req, res) => {
  try {
    res.status(200).json({ message: 'User logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { _id: userId } = req.user;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }

    const user = await User.findById(userId)
      .populate('selectedPets', 'name image')
      .populate('selectedInterests', 'name image')
      .populate('selectedCauses', 'name')
      .populate('favoriteSports', 'name image')
      .populate('selectedValuesInAPerson', 'name')
      .populate('selectedLoveQuestions', 'id title questionImage')
      .populate({
        path: 'selectedPrompts',
        populate: {
          path: 'prompt',
          model: 'Prompt',
          select: 'question',
        },
      })
      .populate({
        path: 'preferences',
        select:
          'interests causes valuesInAPerson loveQuestions prompts pets sports',
        strictPopulate: false,
      })
      .select('-password')
      .lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.relationshipStatus = user.relationshipStatus || null;
    user.havingKids = user.havingKids || null;
    user.wantKids = user.wantKids || null;
    user.language = user.language || null;
    user.height = user.height || null;
    user.education = user.education || null;
    if (user.selectedPrompts && Array.isArray(user.selectedPrompts)) {
      user.selectedPrompts = user.selectedPrompts.map((item) => ({
        id: item?.prompt?._id?.toString() || null,
        question: item?.prompt?.question || null,
        response: item?.response || null,
      }));
    }

    if (
      user.selectedLoveQuestions &&
      Array.isArray(user.selectedLoveQuestions)
    ) {
      user.selectedLoveQuestions = user.selectedLoveQuestions.map(
        ({ id, title, questionImage }) => ({
          id,
          title,
          questionImage,
        })
      );
    }

    const profileCompletion = calculateProfileCompletion(user);

    res.status(200).json({
      message: 'User retrieved successfully',
      user: {
        ...user,
        profileCompletion,
      },
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res
      .status(500)
      .json({ message: 'Internal server error. Please try again later.' });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { _id: userId } = req.user;
    let user = req.user;
    const updateFields = {};

    if (req.body.name) updateFields.name = req.body.name.trim();
    if (req.body.gender) updateFields.gender = req.body.gender;
    if (req.body.language) updateFields.language = req.body.language;
    if (req.body.height !== undefined) {
      const heightValue = Number(req.body.height);
      updateFields.height = heightValue === -1 ? null : heightValue;
    }

    if (req.body.education) {
      updateFields.education =
        req.body.education === '-1' ? '' : req.body.education;
    }
    if (req.body.politicalAffliation)
      updateFields.politicalAffliation = req.body.politicalAffliation;
    if (req.body.connectionGoal) {
      updateFields.connectionGoal = req.body.connectionGoal;
      updateFields.category = req.body.connectionGoal;
    }
    if (req.body.bio) updateFields.bio = req.body.bio;
    if (req.body.aboutMe) updateFields.aboutMe = req.body.aboutMe;
    if (req.body.dealMatch) updateFields.dealMatch = req.body.dealMatch;
    if (req.body.preferredGender)
      updateFields.preferredGender = req.body.preferredGender;
    if (req.body.religion) updateFields.religion = req.body.religion;
    if (req.body.relationshipStatus)
      updateFields.relationshipStatus = req.body.relationshipStatus;
    if (req.body.havingKids) updateFields.havingKids = req.body.havingKids;
    if (req.body.wantKids) updateFields.wantKids = req.body.wantKids;
    if (req.body.visitCountry)
      updateFields.visitCountry = req.body.visitCountry;
    if (req.body.visitCity) updateFields.visitCity = req.body.visitCity;
    if (req.body.dateTo) updateFields.dateTo = req.body.dateTo;
    if (req.body.dateFrom) updateFields.dateFrom = req.body.dateFrom;
    if (req.body.smoking) updateFields.smoking = req.body.smoking;
    if (req.body.drinking) updateFields.drinking = req.body.drinking;
    if (req.body.category) updateFields.category = req.body.category;
    if (req.body.showTag !== undefined) {
      updateFields.showTag =
        req.body.showTag === 'true' || req.body.showTag === true;
    }

    if (!updateFields.profession) {
      updateFields.profession = req.user.profession || {};
    }

    if (req.body.profession) {
      updateFields.profession.jobTitle = req.body.profession.trim();
    }

    if (req.body.income) {
      updateFields.profession.incomeRange = req.body.income.trim();
    }

    if (req.body.hopingToFind) {
      const parsedHopingToFind = parseArray(req.body.hopingToFind);
      updateFields.hopingToFind = parsedHopingToFind
        .map((item) =>
          typeof item === 'string' ? item.trim() : item.title?.trim()
        )
        .filter(Boolean);
    }
    if (req.body.selectedPets)
      updateFields.selectedPets = parseArray(req.body.selectedPets);
    if (req.body.selectedInterests)
      updateFields.selectedInterests = parseArray(req.body.selectedInterests);
    if (req.body.selectedCauses)
      updateFields.selectedCauses = parseArray(req.body.selectedCauses);
    if (req.body.favoriteSports)
      updateFields.favoriteSports = parseArray(req.body.favoriteSports);
    if (req.body.selectedValuesInAPerson)
      updateFields.selectedValuesInAPerson = parseArray(
        req.body.selectedValuesInAPerson
      );

    // New preference fields
    if (req.body.selectedReligions)
      updateFields.selectedReligions = parseArray(req.body.selectedReligions);
    if (req.body.selectedPolitics)
      updateFields.selectedPolitics = parseArray(req.body.selectedPolitics);
    if (req.body.selectedLanguages)
      updateFields.selectedLanguages = parseArray(req.body.selectedLanguages);
    if (req.body.selectedCommunicationStyles)
      updateFields.selectedCommunicationStyles = parseArray(req.body.selectedCommunicationStyles);
    if (req.body.selectedDietPreferences)
      updateFields.selectedDietPreferences = parseArray(req.body.selectedDietPreferences);
    if (req.body.selectedSocialMediaHabits)
      updateFields.selectedSocialMediaHabits = parseArray(req.body.selectedSocialMediaHabits);
    if (req.body.selectedSleepPatterns)
      updateFields.selectedSleepPatterns = parseArray(req.body.selectedSleepPatterns);
    if (req.body.selectedCovidVaccines)
      updateFields.selectedCovidVaccines = parseArray(req.body.selectedCovidVaccines);

    if (req.body.images !== undefined) {
      const processedImages = parseArray(req.body.images)
        .filter((url) => typeof url === 'string' && url.trim())
        .slice(0, 6);
      const transformedImages = transformUrlsToCDN(processedImages);
      updateFields.images = transformedImages;
      updateFields.profileImage = transformedImages[0] || null;
    }

    if (req.body.video !== undefined) {
      const videoUrl =
        typeof req.body.video === 'string'
          ? req.body.video.trim()
          : Array.isArray(req.body.video)
          ? req.body.video[0]?.trim() || null
          : null;
      updateFields.video = transformUrlsToCDN(videoUrl);
    }

    if (
      req.body.selectedPrompts &&
      typeof req.body.selectedPrompts === 'object'
    ) {
      const { promptId, response, index } = req.body.selectedPrompts;

      if (promptId && response?.trim()) {
        updateFields.selectedPrompts = user.selectedPrompts || [];

        if (
          typeof index === 'number' &&
          index >= 0 &&
          index < updateFields.selectedPrompts.length
        ) {
          console.log(
            `Replacing prompt at index ${index} with new prompt:`,
            promptId
          );
          updateFields.selectedPrompts[index] = {
            prompt: promptId,
            response: response.trim(),
          };
        } else {
          const existingIndex = updateFields.selectedPrompts.findIndex(
            (p) => String(p.prompt) === String(promptId)
          );

          if (existingIndex !== -1) {
            console.log(
              `Updating existing prompt ${promptId} with response:`,
              response
            );
            updateFields.selectedPrompts[existingIndex].response =
              response.trim();
          } else {
            console.log(
              `Adding new prompt ${promptId} with response:`,
              response
            );
            updateFields.selectedPrompts.push({
              prompt: promptId,
              response: response.trim(),
            });
          }
        }
      }
    }

    if (req.body.selectedQuestions) {
      let selectedQuestions = req.body.selectedQuestions;

      updateFields.selectedQuestions = selectedQuestions
        .map((q) => ({
          customQuestion: q['customQuestion']?.trim(),
        }))
        .filter((q) => q.customQuestion);
    }
    if (req.body.selectedLoveQuestions) {
      const loveQuestions = req.body.selectedLoveQuestions;
      const uploadedImage =
        req.files?.['questionImage']?.[0]?.uploadUrl || null;

      const lastLoveQuestion = await LoveQuestion.findOne().sort({ _id: -1 });

      if (!lastLoveQuestion) {
        return res
          .status(404)
          .json({ message: 'No LoveQuestions found in the database.' });
      }

      const lastLoveQuestionId = lastLoveQuestion._id.toString();
      const existingLoveQuestionsMap = new Map(
        user.selectedLoveQuestions.map((q) => [String(q.id), q])
      );

      await Promise.all(
        loveQuestions.map(async (loveQuestion) => {
          const { id, title, questionImage } = loveQuestion;
          const loveQuestionId = String(id);

          const finalImage =
            lastLoveQuestionId === loveQuestionId
              ? uploadedImage || questionImage
              : questionImage;

          if (existingLoveQuestionsMap.has(loveQuestionId)) {
            if (lastLoveQuestionId === loveQuestionId) {
              await User.updateOne(
                { _id: userId, 'selectedLoveQuestions.id': loveQuestionId },
                {
                  $set: { 'selectedLoveQuestions.$.questionImage': finalImage },
                }
              );
            }
          } else {
            await User.updateOne(
              { _id: userId },
              {
                $addToSet: {
                  selectedLoveQuestions: {
                    id: loveQuestionId,
                    title,
                    questionImage: finalImage,
                  },
                },
              }
            );
          }
        })
      );
    }

    if (req.body.currentLocation) {
      let parsedLocation = Array.isArray(req.body.currentLocation)
        ? req.body.currentLocation
        : parseArray(req.body.currentLocation);
      if (
        !parsedLocation ||
        !Array.isArray(parsedLocation) ||
        parsedLocation.length !== 2
      ) {
        return res.status(400).json({
          message:
            'Invalid currentLocation format. It must be an array [longitude, latitude].',
        });
      }
      updateFields.currentLocation = {
        type: 'Point',
        coordinates: [
          parseFloat(parsedLocation[0]),
          parseFloat(parsedLocation[1]),
        ],
      };
    }

    if (Object.keys(updateFields).length > 0) {
      const updatedUser = await User.findByIdAndUpdate(userId, updateFields, {
        new: true,
      }).select('-password');

      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found.' });
      }
      const profileCompletion = calculateProfileCompletion(updatedUser);
      await createUserInFirebase(
        updatedUser._id,
        updatedUser.name,
        updatedUser.profileImage
      );
      res.status(200).json({
        message: 'User updated successfully!',
        user: {
          ...updatedUser.toObject(),
          profileCompletion,
        },
      });
    } else {
      res.status(400).json({ message: 'No valid fields provided for update.' });
    }
  } catch (error) {
    console.error('Error in updateUser:', error);
    res
      .status(500)
      .json({ message: 'Internal server error. Please try again later.' });
  }
};

// export const updateUser = async (req, res) => {
//   try {
//     const { _id: userId } = req.user;
//     // Debug: log incoming request to help diagnose update issues
//     console.log('📥 updateUser called. Authenticated userId:', userId);
//     console.log('📥 updateUser body preview:', {
//       selectedCauses: req.body?.selectedCauses,
//       selectedInterests: req.body?.selectedInterests,
//       selectedValuesInAPerson: req.body?.selectedValuesInAPerson,
//       images: req.body?.images,
//       video: req.body?.video,
//       selectedQuestions: req.body?.selectedQuestions,
//     });
//     let user = req.user;
//     const updateFields = {};

//     if (req.body.name) updateFields.name = req.body.name.trim();
//     if (req.body.gender) updateFields.gender = req.body.gender;
//     if (req.body.language) updateFields.language = req.body.language;
//     if (req.body.height !== undefined) {
//       const heightValue = Number(req.body.height);
//       updateFields.height = heightValue === -1 ? null : heightValue;
//     }

//     if (req.body.education) {
//       updateFields.education =
//         req.body.education === '-1' ? '' : req.body.education;
//     }

//     // Add new lifestyle fields - SIMPLE LIKE OLD CODE
//     if (req.body.personalityType)
//       updateFields.personalityType = req.body.personalityType;
//     if (req.body.covidVaxStatus)
//       updateFields.covidVaxStatus = req.body.covidVaxStatus;
//     if (req.body.communicationStyle)
//       updateFields.communicationStyle = req.body.communicationStyle;
//     if (req.body.loveLangShow)
//       updateFields.loveLangShow = req.body.loveLangShow;
//     if (req.body.loveLangReceive)
//       updateFields.loveLangReceive = req.body.loveLangReceive;
//     if (req.body.dietaryPreferences)
//       updateFields.dietaryPreferences = req.body.dietaryPreferences;
//     if (req.body.socialMediaStatus)
//       updateFields.socialMediaStatus = req.body.socialMediaStatus;
//     if (req.body.sleepingHabits)
//       updateFields.sleepingHabits = req.body.sleepingHabits;
//     if (req.body.weekendFun) updateFields.weekendFun = req.body.weekendFun;
//     if (req.body.cannabis) updateFields.cannabis = req.body.cannabis;
//     if (req.body.hardDrugs) updateFields.hardDrugs = req.body.hardDrugs;

//     if (req.body.politicalAffliation)
//       updateFields.politicalAffliation = req.body.politicalAffliation;
//     if (req.body.connectionGoal) {
//       updateFields.connectionGoal = req.body.connectionGoal;
//       updateFields.category = req.body.connectionGoal;
//     }
//     if (req.body.bio) updateFields.bio = req.body.bio;
//     if (req.body.aboutMe) updateFields.aboutMe = req.body.aboutMe;
//     if (req.body.dealMatch) updateFields.dealMatch = req.body.dealMatch;
//     if (req.body.preferredGender)
//       updateFields.preferredGender = req.body.preferredGender;
//     if (req.body.religion) updateFields.religion = req.body.religion;
//     if (req.body.relationshipStatus)
//       updateFields.relationshipStatus = req.body.relationshipStatus;
//     if (req.body.havingKids) updateFields.havingKids = req.body.havingKids;
//     if (req.body.wantKids) updateFields.wantKids = req.body.wantKids;
//     if (req.body.visitCountry)
//       updateFields.visitCountry = req.body.visitCountry;
//     if (req.body.visitCity) updateFields.visitCity = req.body.visitCity;
//     if (req.body.dateTo) updateFields.dateTo = req.body.dateTo;
//     if (req.body.dateFrom) updateFields.dateFrom = req.body.dateFrom;
//     if (req.body.smoking) updateFields.smoking = req.body.smoking;
//     if (req.body.drinking) updateFields.drinking = req.body.drinking;
//     if (req.body.category) updateFields.category = req.body.category;
//     if (req.body.showTag !== undefined) {
//       updateFields.showTag =
//         req.body.showTag === 'true' || req.body.showTag === true;
//     }

//     if (!updateFields.profession) {
//       updateFields.profession = req.user.profession || {};
//     }

//     if (req.body.profession) {
//       updateFields.profession.jobTitle = req.body.profession.trim();
//     }

//     if (req.body.income) {
//       updateFields.profession.incomeRange = req.body.income.trim();
//     }

//     const normalizeIdArray = (raw) => {
//       const parsed = parseArray(raw);
//       const items = Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
//       return items
//         .map((it) => (it === null || it === undefined ? '' : String(it)))
//         .map((s) => s.replace(/^["'\s]+|["'\s]+$/g, ''))
//         .map((s) => s.trim())
//         .filter((s) => s.length > 0 && mongoose.Types.ObjectId.isValid(s))
//         .map((s) => new mongoose.Types.ObjectId(s));
//     };

//     if (req.body.hopingToFind) {
//       const parsedHopingToFind = parseArray(req.body.hopingToFind);
//       updateFields.hopingToFind = parsedHopingToFind
//         .map((item) =>
//           typeof item === 'string' ? item.trim() : item.title?.trim()
//         )
//         .filter(Boolean);
//     }

//     if (req.body.selectedPets)
//       updateFields.selectedPets = normalizeIdArray(req.body.selectedPets);
//     if (req.body.selectedInterests)
//       updateFields.selectedInterests = normalizeIdArray(
//         req.body.selectedInterests
//       );
//     if (req.body.selectedCauses)
//       updateFields.selectedCauses = normalizeIdArray(req.body.selectedCauses);
//     if (req.body.favoriteSports)
//       updateFields.favoriteSports = normalizeIdArray(req.body.favoriteSports);
//     if (req.body.selectedValuesInAPerson)
//       updateFields.selectedValuesInAPerson = normalizeIdArray(
//         req.body.selectedValuesInAPerson
//       );

//     if (req.body.selectedConnectionTypes)
//       updateFields.selectedConnectionTypes = normalizeIdArray(
//         req.body.selectedConnectionTypes
//       );

//     if (req.body.selectedCurrentRelationshipStatuses)
//       updateFields.selectedCurrentRelationshipStatuses = normalizeIdArray(
//         req.body.selectedCurrentRelationshipStatuses
//       );

//     if (req.body.selectedFamilyPlanningOptions)
//       updateFields.selectedFamilyPlanningOptions = normalizeIdArray(
//         req.body.selectedFamilyPlanningOptions
//       );

//     if (req.body.images !== undefined) {
//       const processedImages = parseArray(req.body.images)
//         .filter((url) => typeof url === 'string' && url.trim())
//         .slice(0, 6);
//       const transformedImages = transformUrlsToCDN(processedImages);
//       updateFields.images = transformedImages;
//       updateFields.profileImage = transformedImages[0] || null;
//     }

//     if (req.body.video !== undefined) {
//       const videoUrl =
//         typeof req.body.video === 'string'
//           ? req.body.video.trim()
//           : Array.isArray(req.body.video)
//           ? req.body.video[0]?.trim() || null
//           : null;
//       updateFields.video = transformUrlsToCDN(videoUrl);
//     }

//     if (req.body.selectedPrompts) {
//       const selectedPrompts = parseArray(req.body.selectedPrompts);
//       updateFields.selectedPrompts = selectedPrompts
//         .map((p) => ({
//           prompt: p.prompt,
//           response: p.response?.trim(),
//         }))
//         .filter((p) => p.prompt && p.response);
//     }

//     if (req.body.selectedQuestions) {
//       // Ensure we have an array before mapping (supports JSON-string or actual array)
//       const selectedQuestionsRaw = req.body.selectedQuestions;
//       const selectedQuestionsArr = parseArray(selectedQuestionsRaw) || [];
//       if (Array.isArray(selectedQuestionsArr)) {
//         updateFields.selectedQuestions = selectedQuestionsArr
//           .map((q) => ({
//             customQuestion:
//               q && q.customQuestion ? String(q.customQuestion).trim() : null,
//           }))
//           .filter((q) => q.customQuestion);
//       }
//     }

//     if (req.body.selectedLoveQuestions) {
//       // selectedLoveQuestions may be sent as JSON-string or as an array
//       const loveQuestionsRaw = req.body.selectedLoveQuestions;
//       const loveQuestions = parseArray(loveQuestionsRaw) || [];
//       const uploadedImage =
//         req.files?.['questionImage']?.[0]?.uploadUrl || null;

//       const lastLoveQuestion = await LoveQuestion.findOne().sort({ _id: -1 });

//       if (!lastLoveQuestion) {
//         return res
//           .status(404)
//           .json({ message: 'No LoveQuestions found in the database.' });
//       }

//       const lastLoveQuestionId = lastLoveQuestion._id.toString();
//       const existingLoveQuestionsMap = new Map(
//         (user.selectedLoveQuestions || []).map((q) => [String(q.id), q])
//       );

//       await Promise.all(
//         loveQuestions.map(async (loveQuestion) => {
//           const { id, title, questionImage } = loveQuestion || {};
//           const loveQuestionId = String(id);

//           const finalImage =
//             lastLoveQuestionId === loveQuestionId
//               ? uploadedImage || questionImage
//               : questionImage;

//           if (existingLoveQuestionsMap.has(loveQuestionId)) {
//             if (lastLoveQuestionId === loveQuestionId) {
//               await User.updateOne(
//                 { _id: userId, 'selectedLoveQuestions.id': loveQuestionId },
//                 {
//                   $set: { 'selectedLoveQuestions.$.questionImage': finalImage },
//                 }
//               );
//             }
//           } else {
//             await User.updateOne(
//               { _id: userId },
//               {
//                 $addToSet: {
//                   selectedLoveQuestions: {
//                     id: loveQuestionId,
//                     title,
//                     questionImage: finalImage,
//                   },
//                 },
//               }
//             );
//           }
//         })
//       );
//     }

//     // currentLocation is optional in form submissions. Only validate when a non-empty value is provided.
//     if (
//       req.body.currentLocation !== undefined &&
//       req.body.currentLocation !== null &&
//       req.body.currentLocation !== ''
//     ) {
//       let parsedLocation = Array.isArray(req.body.currentLocation)
//         ? req.body.currentLocation
//         : parseArray(req.body.currentLocation);

//       // If parseArray returned a single-value (e.g. a string) try to coerce to array by splitting on comma
//       if (
//         !Array.isArray(parsedLocation) &&
//         typeof parsedLocation === 'string' &&
//         parsedLocation.includes(',')
//       ) {
//         parsedLocation = parsedLocation.split(',').map((s) => s.trim());
//       }

//       if (
//         !parsedLocation ||
//         !Array.isArray(parsedLocation) ||
//         parsedLocation.length !== 2
//       ) {
//         return res.status(400).json({
//           message:
//             'Invalid currentLocation format. It must be an array [longitude, latitude].',
//         });
//       }
//       updateFields.currentLocation = {
//         type: 'Point',
//         coordinates: [
//           parseFloat(parsedLocation[0]),
//           parseFloat(parsedLocation[1]),
//         ],
//       };
//     }

//     if (Object.keys(updateFields).length > 0) {
//       const updatedUser = await User.findByIdAndUpdate(userId, updateFields, {
//         new: true,
//       }).select('-password');

//       if (!updatedUser) {
//         return res.status(404).json({ message: 'User not found.' });
//       }

//       const profileCompletion = calculateProfileCompletion(updatedUser);

//       await createUserInFirebase(
//         updatedUser._id,
//         updatedUser.name,
//         updatedUser.profileImage
//       );

//       res.status(200).json({
//         message: 'User updated successfully!',
//         user: {
//           ...updatedUser.toObject(),
//           profileCompletion,
//         },
//       });
//     } else {
//       res.status(400).json({ message: 'No valid fields provided for update.' });
//     }
//   } catch (error) {
//     console.error('Error in updateUser:', error);
//     res
//       .status(500)
//       .json({ message: 'Internal server error. Please try again later.' });
//   }
// };
export const removePrompt = async (req, res) => {
  try {
    const { _id: userId } = req.user;
    const { promptId } = req.body;

    if (!promptId) {
      return res.status(400).json({ message: 'Prompt ID is required.' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $pull: { selectedPrompts: { prompt: promptId } } },
      { new: true, runValidators: false }
    ).select('selectedPrompts');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({
      message: 'Prompt removed successfully!',
      selectedPrompts: updatedUser.selectedPrompts,
    });
  } catch (error) {
    console.error('Error in removePrompt:', error);
    return res
      .status(500)
      .json({ message: 'Internal server error. Please try again later.' });
  }
};

export const deleteUserSelection = async (req, res) => {
  try {
    const { _id } = req.user;
    const { key, id } = req.body;

    if (!_id || !key || !id) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const allowedKeys = [
      'selectedPrompts',
      'selectedLoveQuestions',
      'selectedQuestions',
    ];

    if (!allowedKeys.includes(key)) {
      return res.status(400).json({ message: 'Invalid key' });
    }

    const user = await User.findById(_id).lean();
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Determine whether to use `id` or `_id` for comparison
    const itemToDelete = user[key]?.find(
      (item) => item.id?.toString() === id || item._id?.toString() === id
    );

    console.log('🚀 ~ deleteUserSelection ~ itemToDelete:', itemToDelete);

    if (!itemToDelete) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Use the correct field for deletion (`id` for most, `_id` for selectedQuestions)
    const deletionField = key === 'selectedQuestions' ? '_id' : 'id';

    const updatedUser = await User.findByIdAndUpdate(
      _id,
      { $pull: { [key]: { [deletionField]: id } } },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found after deletion' });
    }

    res.status(200).json({
      message: 'Deleted successfully',
      deletedItem: itemToDelete,
    });
  } catch (error) {
    console.error('Error deleting selection:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const uploadUserMedia = async (req, res) => {
  try {
    const { _id: userId } = req.user;
    const user = await User.findById(userId).select('images video privateImages privateVideo');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (!Array.isArray(user.images)) {
      user.images = [];
    }
    if (!Array.isArray(user.privateImages)) {
      user.privateImages = [];
    }

    const newImages =
      req.files?.['images']?.map((file) => file.uploadUrl) || [];
    const newVideo = req.files?.['video']?.[0]?.uploadUrl || null;
    const newPrivateImages =
      req.files?.['privateImages']?.map((file) => file.uploadUrl) || [];
    const newPrivateVideo = req.files?.['privateVideo']?.[0]?.uploadUrl || null;

    const updateFields = {};

    if (newVideo) {
      updateFields.video = newVideo;
    }
    if (newPrivateVideo) {
      updateFields.privateVideo = newPrivateVideo;
    }

    let updatedImages = [...user.images];
    let updatedPrivateImages = [...user.privateImages];

    newImages.forEach((newImg) => {
      if (updatedImages.length < 7) {
        updatedImages.push(newImg);
      }
    });

    newPrivateImages.forEach((newImg) => {
      if (updatedPrivateImages.length < 3) {
        updatedPrivateImages.push(newImg);
      }
    });

    updateFields.images = updatedImages;
    updateFields.privateImages = updatedPrivateImages;

    if (updatedImages.length > 7) {
      return res.status(400).json({ message: 'Maximum of 7 public images allowed.' });
    }
    if (updatedPrivateImages.length > 3) {
      return res.status(400).json({ message: 'Maximum of 3 private images allowed.' });
    }
    if (updatedImages.length > 5 && updateFields.video !== undefined) {
      return res
        .status(400)
        .json({ message: 'Cannot have more than 5 public images with a public video.' });
    }
    if (updatedPrivateImages.length > 2 && updateFields.privateVideo !== undefined) {
      return res
        .status(400)
        .json({ message: 'Cannot have more than 2 private images with a private video.' });
    }

    updateFields.profileImage = updatedImages[0] ?? null;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true }
    ).select('-password');

    return res.status(200).json({
      message: 'User media updated successfully!',
      user: updatedUser.toObject(),
    });
  } catch (error) {
    console.error('Error in uploadUserMedia:', error);
    return res
      .status(500)
      .json({ message: 'Internal server error. Please try again later.' });
  }
};

export const getUserMedia = async (req, res) => {
  try {
    const { _id } = req.user;
    const user = await User.findOne({ _id }).select('images video');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ images: user.images, video: user.video });
  } catch (error) {
    console.error('Error fetching media:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};
export const deleteSingleUserMedia = async (req, res) => {
  try {
    const { _id: userId } = req.user;
    const { mediaType, index, isPrivate } = req.body;

    let selectFields = 'images video';
    if (isPrivate) {
      selectFields = 'privateImages privateVideo';
    }

    const user = await User.findById(userId).select(selectFields);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (!mediaType || (mediaType !== 'image' && mediaType !== 'video')) {
      return res.status(400).json({
        message: 'Invalid or missing mediaType. Use "image" or "video".',
      });
    }

    const updateFields = {};

    if (mediaType === 'video') {
      const videoField = isPrivate ? 'privateVideo' : 'video';
      if (!user[videoField]) {
        return res.status(400).json({ message: `No ${isPrivate ? 'private' : 'public'} video found to delete.` });
      }
      updateFields[videoField] = null;
    } else if (mediaType === 'image') {
      const imageField = isPrivate ? 'privateImages' : 'images';
      if (index === undefined) {
        return res.status(400).json({ message: 'Image index not provided.' });
      }
      const imageIndex = parseInt(index);
      if (
        isNaN(imageIndex) ||
        imageIndex < 0 ||
        imageIndex >= user[imageField].length
      ) {
        return res.status(400).json({ message: 'Invalid image index.' });
      }
      if (user[imageField].length === 1) {
        return res
          .status(400)
          .json({ message: 'Cannot delete the last remaining image.' });
      }

      const updatedImages = [...user[imageField]];
      updatedImages.splice(imageIndex, 1);
      updateFields[imageField] = updatedImages;

      if (!isPrivate && imageIndex === 0) {
        updateFields.profileImage = updatedImages[0] ?? null;
      }
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateFields, {
      new: true,
    }).select('-password');

    return res.status(200).json({
      message: 'Media deleted successfully!',
      user: updatedUser.toObject(),
    });
  } catch (error) {
    console.error('Error in deleteSingleUserMedia:', error);
    return res
      .status(500)
      .json({ message: 'Internal server error. Please try again later.' });
  }
};

export const getTerms = async (req, res) => {
  try {
    const terms = await TermsAndConditions.findOne().sort({ updatedAt: -1 });
    if (terms) {
      res.json(terms);
    } else {
      res.status(404).json({ message: 'Terms and Conditions not found' });
    }
  } catch (error) {
    console.error('Error in getTerms:', error);
    res.status(500).json({ message: 'Internal Server error' });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const { refreshToken, userId } = req.body;

    if (!refreshToken || !userId) {
      return res
        .status(401)
        .json({ message: 'Refresh token and user ID required.' });
    }

    const user = await User.findById(userId).select(
      '+refreshToken +refreshTokenExpires'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (!user.refreshToken || !user.refreshTokenExpires) {
      return res.status(401).json({ message: 'Refresh token missing.' });
    }

    if (user.refreshTokenExpires < Date.now()) {
      return res.status(401).json({ message: 'Refresh token expired.' });
    }

    if (refreshToken !== user.refreshToken) {
      return res.status(401).json({ message: 'Invalid refresh token.' });
    }

    const newAccessToken = jwt.sign(
      { id: user._id, uid: user.uid },
      process.env.JWT_SECRET,
      { expiresIn: '15d' }
    );
    const newRefreshToken = crypto.randomBytes(40).toString('hex');
    const newExpiry = Date.now() + 60 * 24 * 60 * 60 * 1000;

    user.refreshToken = newRefreshToken;
    user.refreshTokenExpires = newExpiry;
    await user.save();

    return res.json({
      token: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error('Error in refreshToken:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

export const getPrivacyPolicy = async (req, res) => {
  try {
    const policy = await PrivacyPolicy.findOne().sort({ updatedAt: -1 });
    if (policy) {
      res.json(policy);
    } else {
      res.status(404).json({ message: 'Privacy Policy not found' });
    }
  } catch (error) {
    console.error('Error in getPrivacyPolicy:', error);
    res.status(500).json({ message: 'Internal Server error' });
  }
};
export const updateProfileImage = async (req, res) => {
  const { _id } = req.user;
  const files = req.files;

  try {
    const user = await User.findById(_id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (files && files.images && files.images.length > 0) {
      const profileImage = files.images[0].uploadUrl;

      user.profileImage = profileImage;
      await user.save();

      return res
        .status(200)
        .json({ message: 'Profile image updated successfully', profileImage });
    } else {
      return res.status(400).json({ message: 'No profile image uploaded' });
    }
  } catch (error) {
    console.error('Error updating profile image:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateFcmToken = async (req, res) => {
  const { userId, fcmToken } = req.body;
  if (!userId || !fcmToken)
    return res.status(400).json({ message: 'Missing fields' });

  try {
    await User.findByIdAndUpdate(userId, { fcmToken });
    res.status(200).json({ message: 'FCM token updated' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating FCM token', error: err });
  }
};

// Create or update notification settings
export const updateNotificationSettings = async (req, res) => {
  const { userId, matches, events } = req.body;

  try {
    const update = {};
    if (typeof matches === 'boolean') update.matches = matches;
    if (typeof events === 'boolean') update.events = events;

    const settings = await NotificationSettings.findOneAndUpdate(
      { user: userId },
      { $set: update },
      { new: true, upsert: true }
    );

    res.status(200).json(settings);
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error updating notification settings', error });
  }
};

export const getOtherUserById = async (req, res) => {
  try {
    const { shortlink } = req.params;

    if (!shortlink) {
      return res.status(400).json({ message: 'Shortlink is required' });
    }

    const user = await User.findOne({ shortlink })
      .populate('selectedPets', 'name image')
      .populate('selectedInterests', 'name image')
      .populate('selectedCauses', 'name')
      .populate('favoriteSports', 'name image')
      .populate('selectedValuesInAPerson', 'name')
      .populate('selectedLoveQuestions', 'title questionImage')
      .populate({
        path: 'selectedPrompts',
        populate: {
          path: 'prompt',
          model: 'Prompt',
          select: 'question',
        },
      })
      .select('-password -fcmToken')
      .lean();

    if (!user) {
      return res
        .status(404)
        .json({ message: 'User not found with this shortlink' });
    }

    // // Check if the current user's category matches the profile's category
    if (req.user.category !== user.category) {
      return res.status(409).json({
        message: 'Please change your category to view this profile.',
      });
    }

    const profileCompletion = calculateProfileCompletion(user);

    res.status(200).json({
      success: true,
      user: {
        ...user,
        profileCompletion,
      },
    });
  } catch (error) {
    console.error('Error in getOtherUserById:', error);
    res.status(500).json({
      message: 'Internal server error. Please try again later.',
    });
  }
};

// controller
export const updateSubscription = async (req, res) => {
  const { userId } = req.user;
  const {
    isSubscribed,
    swipeCount,
    superSwipeCount,
    giftCount,
    subscriptionExpiresAt,
  } = req.body;

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isSubscribed = isSubscribed;
    user.swipeCount = swipeCount;
    user.superSwipeCount = superSwipeCount;
    user.giftCount = giftCount;
    user.subscriptionExpiresAt = subscriptionExpiresAt;

    await user.save();
    res.status(200).json({ message: 'Subscription updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

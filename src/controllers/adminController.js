import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import dotenv from 'dotenv';
import Admin from '../models/adminModel.js';
import sendEmail from '../services/sendEmail.js';
import User from '../models/userModel.js';
import Match from '../models/matchModel.js';
import BlacklistedToken from '../models/blacklistedTokens.js';
import { PrivacyPolicy, TermsAndConditions } from '../models/settingsModel.js';
import UserSocialConnections from '../models/socialConnectionsModel.js';
import SpotifyArtist from '../models/spotifyModel.js';
import YoutubeChannels from '../models/youtubeModel.js';
import SocialAccount from '../models/socialAccountsModel.js';
import calculateProfileCompletion from '../utils/profileUtils.js';
dotenv.config();

export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email });
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res
        .status(400)
        .json({ message: 'Email or password is incorrect' });
    }

    // if (admin.isLoggedIn) {
    //   return res
    //     .status(403)
    //     .json({
    //       message: 'Multiple login detected. Already logged in elsewhere.',
    //     });
    // }

    const token = jwt.sign(
      { id: admin._id, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // admin.isLoggedIn = true;
    // admin.currentToken = token;
    // await admin.save();

    res.status(200).json({
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Internal server error' });
  }
};

const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const admin = await Admin.findOne({ email });

    if (!admin) return res.status(400).json({ message: 'Admin not found' });
    const otpCode = generateOTP();
    const hashedOtp = crypto.createHash('sha256').update(otpCode).digest('hex');

    admin.resetPasswordToken = hashedOtp;
    admin.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await admin.save();
    const message = `Your password reset OTP code is: ${otpCode}. It is valid for 15 minutes.`;
    await sendEmail(admin.email, 'Admin Password Reset OTP', message);

    res.status(200).json({ message: 'OTP sent to email' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;

    const passwordRegex =
      /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;

    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        message:
          'Password must be at least 6 characters long, contain one uppercase letter, one number, and one special character.',
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const admin = await Admin.findOne({ email });

    if (!admin) return res.status(400).json({ message: 'Admin not found' });

    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    if (!admin.resetPasswordToken || !admin.resetPasswordExpires) {
      return res.status(400).json({ message: 'OTP not generated' });
    }

    if (
      admin.resetPasswordToken !== hashedOtp ||
      admin.resetPasswordExpires < Date.now()
    ) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    admin.password = hashedPassword;
    admin.resetPasswordToken = undefined;
    admin.resetPasswordExpires = undefined;

    await admin.save();

    res.status(200).json({ message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Internal server error' });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const { category } = req.query;
    let filter = {};
    if (category) filter.connectionGoal = category;
    const users = await User.find(filter)
      .select(
        'profileImage name age gender location connectionGoal interests bio status verified'
      )
      .populate('selectedInterests', 'name');
    const totalUsers = await User.countDocuments(filter);

    res.status(200).json({ totalUsers, users });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id)
      .select(
        'name uid email education phone gender age dob location currentLocation connectionGoal height bio video aboutMe dealMatch preferredGender hopingToFind profession religion politicalAffliation smoking drinking category profileCompletion status verified images profileImage refreshTokenExpires createdAt updatedAt provider relationshipStatus havingKids wantKids selectedConnectionTypes selectedCurrentRelationshipStatuses selectedFamilyPlanningOptions visitCountry visitCity dateFrom dateTo personalityType communicationStyle dietaryPreferences socialMediaStatus sleepingHabits weekendFun cannabis hardDrugs'
      )
      .populate('selectedInterests', 'name image')
      .populate('selectedCauses', 'name')
      .populate('selectedValuesInAPerson', 'name')
      .populate('selectedQuestions', 'title questionImage')
      .populate('selectedPets', 'name image')
      .populate('favoriteSports', 'name image')
      .populate('selectedLoveQuestions', 'title questionImage')
      .populate('selectedConnectionTypes', 'name')
      .populate('selectedCurrentRelationshipStatuses', 'name')
      .populate('selectedFamilyPlanningOptions', 'name')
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

    const getLoginPlatform = (user) => {
      const provider = user.provider ? user.provider.toLowerCase() : null;

      const socialProviders = ['google', 'facebook', 'instagram', 'apple'];

      if (provider && socialProviders.includes(provider)) {
        return provider;
      }

      if (user.phone && !user.email) return 'phone';

      if (user.email && !user.phone) {
        const emailDomain = user.email.split('@')[1];
        switch (emailDomain) {
          case 'gmail.com':
            return 'google';
          case 'facebook.com':
            return 'facebook';
          case 'instagram.com':
            return 'instagram';
          default:
            return 'email';
        }
      }

      if (user.phone && user.email) {
        return provider || 'email';
      }

      return 'unknown';
    };

    user.authentication = {
      method: getLoginPlatform(user),
      provider: user.provider || null,
      hasEmail: !!user.email,
      hasPhone: !!user.phone,
      isSocial: ['google', 'facebook', 'instagram', 'apple'].includes(
        getLoginPlatform(user)
      ),
      isVerified: user.verified || false,
    };

    const socialConnections = (await UserSocialConnections.findOne({
      userId: id,
    })) || {
      isSpotifyConnected: false,
      isYouTubeConnected: false,
      isInstagramConnected: false,
      isFacebookConnected: false,
    };

    const socialData = await Promise.all([
      SpotifyArtist.find({ userId: id }),
      YoutubeChannels.find({ userId: id }),
      SocialAccount.findOne({ userId: id, platform: 'instagram' }),
      SocialAccount.findOne({ userId: id, platform: 'facebook' }),
    ]);

    const [spotifyArtists, youtubeChannels, instagramAccount, facebookAccount] =
      socialData;
    const removeId = (arr) =>
      Array.isArray(arr) ? arr.map(({ _id, ...rest }) => rest) : [];

    user.selectedInterests = removeId(user.selectedInterests);
    user.selectedCauses = removeId(user.selectedCauses);
    user.selectedValuesInAPerson = removeId(user.selectedValuesInAPerson);
    user.selectedQuestions = removeId(user.selectedQuestions);
    user.selectedPets = removeId(user.selectedPets);
    user.favoriteSports = removeId(user.favoriteSports);
    user.selectedConnectionTypes = removeId(user.selectedConnectionTypes);
    user.selectedCurrentRelationshipStatuses = removeId(user.selectedCurrentRelationshipStatuses);
    user.selectedFamilyPlanningOptions = removeId(user.selectedFamilyPlanningOptions);

    if (user.selectedPrompts && Array.isArray(user.selectedPrompts)) {
      user.selectedPrompts = user.selectedPrompts.map((item) => ({
        id: item?.prompt?._id?.toString() || null,
        question: item?.prompt?.question || null,
        response: item?.response || null,
      }));
    }

    user.socialConnections = {
      isSpotifyConnected: socialConnections.isSpotifyConnected,
      isYouTubeConnected: socialConnections.isYouTubeConnected,
      isInstagramConnected: socialConnections.isInstagramConnected,
      isFacebookConnected: socialConnections.isFacebookConnected,
      spotifyArtists: removeId(spotifyArtists),
      youtubeChannels: removeId(youtubeChannels),
      instagramAccount,
      facebookAccount,
    };
    const completionData = calculateProfileCompletion(user);
    user.profileCompletion = completionData.percentage;
    user.profileCompletionDetails = {
      percentage: completionData.percentage,
      filledCount: completionData.filledCount,
      totalFields: completionData.totalFields,
      filledFields: completionData.filledFields,
      missingFields: completionData.missingFields,
      fieldDetails: completionData.fieldDetails
    };

    res.status(200).json({
      message: 'User retrieved successfully',
      user,
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAllMatches = async (req, res) => {
  try {
    const category = req.query.category;
    const query = category ? { category } : {};
    const matches = await Match.find(query)
      .populate('user1', 'name connectionGoal')
      .populate('user2', 'name connectionGoal');

    res.status(200).json({ matches });
  } catch (error) {
    console.error(' Error fetching matches:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getUsersByCategoryForAdmin = async (req, res) => {
  const { category } = req.params;
  try {
    const users = await User.find({
      connectionGoal: { $regex: new RegExp('^' + category + '$', 'i') },
    })
      .populate('selectedInterests', 'name')
      .populate('selectedCauses', 'name')
      .populate('selectedValuesInAPerson', 'name')
      .populate('selectedPets', 'name')
      .populate('favoriteSports', 'name');
    if (users.length === 0) {
      return res
        .status(404)
        .json({ message: `No users found for category: ${category}` });
    }

    res.status(200).json({ users });
  } catch (error) {
    console.error('Error fetching users for Admin:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getUsersByActivityStatus = async (req, res) => {
  const { status } = req.params;

  try {
    const totalUsers = await User.countDocuments();

    const activeUsers = await User.countDocuments({
      status: { $regex: new RegExp('^active$', 'i') },
    })
      .populate('selectedInterests', 'name')
      .populate('selectedCauses', 'name')
      .populate('selectedValuesInAPerson', 'name')
      .populate('selectedPets', 'name')
      .populate('favoriteSports', 'name');
    const users = await User.find({
      status: { $regex: new RegExp('^' + status + '$', 'i') },
    });

    if (users.length === 0) {
      return res
        .status(404)
        .json({ message: `No users found with status: ${status}` });
    }

    res.status(200).json({
      activeUsers,
      filteredUsers: users,
    });
  } catch (error) {
    console.error('Error fetching users for Admin:', error.message);
    res
      .status(500)
      .json({ message: 'Internal Server error', error: error.message });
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

export const updatePrivacyPolicy = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const updatedPolicy = await PrivacyPolicy.findOneAndUpdate(
      {},
      { content },
      { new: true, upsert: true }
    );

    return res.json(updatedPolicy);
  } catch (error) {
    console.error('Error updating privacy policy:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const getTerms = async (req, res) => {
  try {
    const terms = await TermsAndConditions.findOne().sort({ updatedAt: -1 });

    if (terms) {
      return res.json(terms);
    } else {
      return res
        .status(404)
        .json({ message: 'Terms and Conditions not found' });
    }
  } catch (error) {
    console.error('Error fetching terms and conditions:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
export const updateTerms = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const updatedTerms = await TermsAndConditions.findOneAndUpdate(
      {},
      { content },
      { new: true, upsert: true }
    );

    return res.json(updatedTerms);
  } catch (error) {
    console.error('Error updating terms and conditions:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const getNewSignups = async (req, res) => {
  try {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const newSignups = await User.find({
      createdAt: { $gte: twentyFourHoursAgo },
    }).select('name email createdAt status');
    const newSignupsCount = newSignups.length;
    res.status(200).json({
      success: true,
      newSignupsCount,
      newSignups,
    });
  } catch (error) {
    console.error('Error fetching new signups:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

export const logoutAdmin = async (req, res) => {
  try {
    const token = req.header('Authorization')?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Token is required' });

    const isBlacklisted = await BlacklistedToken.findOne({ token });
    if (isBlacklisted) {
      return res
        .status(401)
        .json({ message: 'Token already expired, please login again' });
    }

    await BlacklistedToken.create({ token });

    const admin = await Admin.findOne({ currentToken: token });
    if (admin) {
      admin.isLoggedIn = false;
      admin.currentToken = null;
      await admin.save();
    }

    res.status(200).json({ message: 'Admin logged out successfully' });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Internal Server Error', error: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

import Like from '../models/likeModel.js';
import Match from '../models/matchModel.js';
import User from '../models/userModel.js';
import Rewind from '../models/rewindModel.js';
import { sendNotification } from '../utils/sendNotification.js';

export const swipeUser2 = async (req, res) => {
  try {
    const { likedUserId, status, category } = req.body;
    const userId = req.user._id;

    // Validate input
    if (
      !likedUserId ||
      !['liked', 'disliked', 'superlike'].includes(status) ||
      !['Lover', 'BFF', 'Travel Buddy'].includes(category)
    ) {
      return res.status(400).json({ message: 'Invalid request' });
    }

    if (userId.toString() === likedUserId.toString()) {
      return res.status(400).json({ message: 'User cannot swipe on themselves' });
    }

    const user = await User.findById(userId);

    // Check swipe limits
    if (status === 'superlike') {
      if (!user.superlikeCount || user.superlikeCount <= 0) {
        return res.status(403).json({ message: 'No superlikes left' });
      }
    } else if (!user.swipeCount || user.swipeCount <= 0) {
      return res.status(403).json({ message: 'No swipes left' });
    }

    // Find existing like or mutual swipe
    const [existingSwipe, mutualSwipe] = await Promise.all([
      Like.findOne({ user: userId, likedUser: likedUserId }),
      ['liked', 'superlike'].includes(status)
        ? Like.findOne({
            user: likedUserId,
            likedUser: userId,
            status: { $in: ['liked', 'superlike'] },
          })
        : null,
    ]);

    if (existingSwipe) {
      existingSwipe.status = status;
      existingSwipe.category = category;
      await existingSwipe.save();
    } else {
      await new Like({
        user: userId,
        likedUser: likedUserId,
        status,
        category,
      }).save();
    }

    // Decrement appropriate count
    if (status === 'superlike') {
      user.superlikeCount -= 1;
    } else {
      user.swipeCount -= 1;
    }
    await user.save();

    // Handle match
    let isMatch = false;
    if (mutualSwipe) {
      isMatch = true;
      await Promise.all([
        new Match({ user1: userId, user2: likedUserId, category }).save(),
        Like.updateMany(
          {
            $or: [
              { user: userId, likedUser: likedUserId },
              { user: likedUserId, likedUser: userId },
            ],
          },
          { matched: true }
        ),
      ]);
    }

    const matchedUserData = isMatch
      ? await User.findById(likedUserId).select('name profileImage')
      : null;

    const response = {
      message: `User ${status} successfully`,
      swipeCount: user.swipeCount,
      superlikeCount: user.superlikeCount,
    };

    if (isMatch && matchedUserData) {
      response.match = {
        matchedUser: {
          name: matchedUserData.name,
          profileImage: matchedUserData.profileImage,
        },
        currentUser: {
          name: req.user.name,
          profileImage: req.user.profileImage,
        },
      };
    }

    return res.status(200).json(response);
  } catch (error) {
    console.error('Swipe error:', error);
    return res.status(500).json({ error: error.message });
  }
};

export const swipeUser = async (req, res) => {
  try {
    const { likedUserId, status, category } = req.body;
    const userId = req.user._id;

    if (
      !likedUserId ||
      !['liked', 'disliked', 'superlike'].includes(status) ||
      !['Lover', 'BFF', 'Travel Buddy'].includes(category)
    ) {
      return res.status(400).json({ message: 'Invalid request' });
    }

    if (userId.toString() === likedUserId.toString()) {
      return res.status(400).json({ message: 'User cannot swipe on themselves' });
    }

    const user = await User.findById(userId);

    if (status === 'superlike') {
      if (!user.superlikeCount || user.superlikeCount <= 0) {
        return res.status(403).json({ message: 'No superlikes left' });
      }
    } else if (!user.swipeCount || user.swipeCount <= 0) {
      return res.status(403).json({ message: 'No swipes left' });
    }

    const [existingSwipe, mutualSwipe] = await Promise.all([
      Like.findOne({ user: userId, likedUser: likedUserId }),
      ['liked', 'superlike'].includes(status)
        ? Like.findOne({
            user: likedUserId,
            likedUser: userId,
            status: { $in: ['liked', 'superlike'] },
          })
        : null,
    ]);

    if (existingSwipe) {
      existingSwipe.status = status;
      existingSwipe.category = category;
      await existingSwipe.save();
    } else {
      await new Like({
        user: userId,
        likedUser: likedUserId,
        status,
        category,
      }).save();
    }

    // Decrement appropriate count
    if (status === 'superlike') {
      user.superlikeCount -= 1;
    } else {
      user.swipeCount -= 1;
    }
    await user.save();

    let isMatch = false;

    if (mutualSwipe) {
      isMatch = true;
      const match = await new Match({ user1: userId, user2: likedUserId, category }).save();

      await Like.updateMany(
        {
          $or: [
            { user: userId, likedUser: likedUserId },
            { user: likedUserId, likedUser: userId },
          ],
        },
        { matched: true }
      );

      const [likedUser, currentUser] = await Promise.all([
        User.findById(likedUserId).select('name profileImage fcmToken'),
        User.findById(userId).select('name profileImage fcmToken'),
      ]);

      // Notify both users about the match
      await Promise.all([
        sendNotification(
          likedUserId,
          'matches',
          '🎉 It’s a Match!',
          `${user.name} just matched with you!`,
          {
            tag: 'Match',
            matchId: match._id.toString(),
            senderId: userId.toString(),
          }
        ),
        sendNotification(
          userId,
          'matches',
          '🎉 It’s a Match!',
          `${likedUser.name} just matched with you!`,
          {
            tag: 'Match',
            matchId: match._id.toString(),
            senderId: likedUserId.toString(),
          }
        ),
      ]);
    } else {
      // Notify liked user (only if liked or superlike)
      if (['liked', 'superlike'].includes(status)) {
        const tag = status === 'superlike' ? 'Super Like' : 'Like';
        const title = tag === 'Super Like' ? '🌟 Someone Super Liked You!' : '💖 Someone Liked You!';
        const body = `${user.name} has shown interest in you`;

        await sendNotification(
          likedUserId,
          'matches',
          title,
          body,
          {
            tag,
            senderId: userId.toString(),
          }
        );
      }
    }

    const matchedUserData = isMatch
      ? await User.findById(likedUserId).select('name profileImage')
      : null;

    const response = {
      message: `User ${status} successfully`,
      swipeCount: user.swipeCount,
      superlikeCount: user.superlikeCount,
    };

    if (isMatch && matchedUserData) {
      response.match = {
        matchedUser: {
          name: matchedUserData.name,
          profileImage: matchedUserData.profileImage,
        },
        currentUser: {
          name: req.user.name,
          profileImage: req.user.profileImage,
        },
      };
    }

    return res.status(200).json(response);
  } catch (error) {
    console.error('Swipe error:', error);
    return res.status(500).json({ error: error.message });
  }
};


export const rewindSwipe = async (req, res) => {
  try {
    const { rewindedUserId, category } = req.body;
    const userId = req.user._id;

    if (!rewindedUserId) {
      return res.status(400).json({ message: 'Invalid request' });
    }

    const lastSwipe = await Like.findOne({
      user: userId,
      likedUser: rewindedUserId,
      category,
    });
    console.log('🚀 ~ rewindSwipe ~ lastSwipe:', lastSwipe);

    if (!lastSwipe) {
      return res
        .status(404)
        .json({ message: 'No previous swipe found for this user' });
    }

    const match = await Match.findOne({
      $or: [
        { user1: userId, user2: rewindedUserId },
        { user1: rewindedUserId, user2: userId },
      ],
      category,
    });

    if (match) {
      await Match.findByIdAndDelete(match._id);

      await User.findByIdAndUpdate(userId, {
        $pull: { matches: rewindedUserId },
      });
      await User.findByIdAndUpdate(rewindedUserId, {
        $pull: { matches: userId },
      });
    }
    const rewind = new Rewind({
      userId,
      rewindedUserId,
      category,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    await rewind.save();

    await Like.findByIdAndDelete(lastSwipe._id);
    const user = await User.findById(userId);
    const swipeUpdate = user.swipes > 0 ? { $inc: { swipes: -1 } } : {};
    await User.findByIdAndUpdate(userId, {
      ...swipeUpdate,
      $pull: {
        likesGiven: rewindedUserId,
        superlikesGiven: rewindedUserId,
        dislikesGiven: rewindedUserId,
      },
    });

    await User.findByIdAndUpdate(rewindedUserId, {
      $pull: {
        likesReceived: userId,
        superlikesReceived: userId,
        dislikesReceived: userId,
      },
    });

    res.status(200).json({
      message: 'Swipe rewound successfully',
      rewindedUser: rewindedUserId,
      category,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getUsersWhoLikedMe = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId)
      .populate('likesReceived', 'name profileImage')
      .populate('superlikesReceived', 'name profileImage');

    const usersWhoLikedMe = {
      likes: user.likesReceived,
      superlikes: user.superlikesReceived,
    };

    res.status(200).json(usersWhoLikedMe);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getUsersILiked = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId)
      .populate('likesGiven', 'name profileImage')
      .populate('superlikesGiven', 'name profileImage');

    const usersILiked = {
      likes: user.likesGiven,
      superlikes: user.superlikesGiven,
    };

    res.status(200).json(usersILiked);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


export const getMatchesByCategory = async (req, res) => {
  try {
    const matches = await Match.find()
      .populate('user1', 'name age gender profileImage connectionGoal')
      .populate('user2', 'name age gender profileImage connectionGoal');

    res.status(200).json({
      success: true,
      count: matches.length,
      data: matches
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};


export const getMatchesByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    const matches = await Match.find({
      $or: [{ user1: userId }, { user2: userId }],
    })
      .populate('user1', 'name profileImage connectionGoal')
      .populate('user2', 'name profileImage connectionGoal');

    const formattedMatches = matches
      .filter((match) => match.user1 && match.user2)
      .map((match) => {
        const isUser1 = match.user1._id.toString() === userId;
        const otherUser = isUser1 ? match.user2 : match.user1;

        return {
          _id: match._id,
          createdAt: match.createdAt,
          otherUser: {
            _id: otherUser._id,
            name: otherUser.name,
            profileImage: otherUser.profileImage,
            connectionGoal: otherUser.connectionGoal,
          },
        };
      });

    const [user, rewindCount] = await Promise.all([
      User.findById(userId).select('name profileImage connectionGoal swipes'), // Added name, profileImage, connectionGoal
      Rewind.countDocuments({ userId }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        user: {
          _id: userId,
          name: user?.name || 'Unknown User',
          profileImage: user?.profileImage || '',
          connectionGoal: user?.connectionGoal || 'Unknown',
          swipes: user?.swipes || 0,
          totalRewinds: rewindCount,
          totalMatches: matches.length,
        },
        matches: formattedMatches,
      },
      count: formattedMatches.length,
      message:
        formattedMatches.length > 0
          ? 'Matches retrieved successfully'
          : 'No matches found for this user',
    });
  } catch (error) {
    console.error('Error fetching matches:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};


export const getUserEngagement = async (req, res) => {
  try {
    
    const users = await User.find().select(
      'name age gender location connectionGoal profileImage'
    );

    const allLikes = await Like.find()
      .populate('user', 'name _id')
      .populate('likedUser', 'name _id');

    const engagementMap = users.reduce((map, user) => {
      map[user._id.toString()] = {
        user: user.toObject(),
        likesGiven: [],
        likesReceived: [],
        superlikesGiven: [],
        superlikesReceived: [],
      };
      return map;
    }, {});

      
    allLikes.forEach((like) => {
      
      if (!like.user?._id || !like.likedUser?._id) {
        console.warn('Skipping like with missing user data:', like._id);
        return;
      }

      const giverId = like.user._id.toString();
      const receiverId = like.likedUser._id.toString();

      
      if (engagementMap[giverId]) {
        const likeData = {
          _id: like.likedUser._id,
          name: like.likedUser.name,
          status: like.status,
          category: like.category,
          createdAt: like.createdAt,
        };

        if (like.status === 'liked') {
          engagementMap[giverId].likesGiven.push(likeData);
        } else if (like.status === 'superlike') {
          engagementMap[giverId].superlikesGiven.push(likeData);
        }
      }

      if (engagementMap[receiverId]) {
        const likeData = {
          _id: like.user._id,
          name: like.user.name,
          status: like.status,
          category: like.category,
          createdAt: like.createdAt,
        };

        if (like.status === 'liked') {
          engagementMap[receiverId].likesReceived.push(likeData);
        } else if (like.status === 'superlike') {
          engagementMap[receiverId].superlikesReceived.push(likeData);
        }
      }
    });

    const engagementData = Object.values(engagementMap).map((data) => ({
      ...data.user,
      likesGiven: data.likesGiven,
      likesReceived: data.likesReceived,
      superlikesGiven: data.superlikesGiven,
      superlikesReceived: data.superlikesReceived,
    }));

    res.status(200).json(engagementData);
  } catch (error) {
    console.error('Error in getUserEngagement:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export const getUserEngagementDetails = async (req, res) => {
  try {
    const { userId } = req.params;

    
    const user = await User.findById(userId).select(
      'name gender age location connectionGoal profileImage swipes createdAt'
    );
    if (!user) return res.status(404).json({ message: 'User not found' });

    
    const [likesGiven, likesReceived, rewinds, matches] = await Promise.all([
      Like.find({ user: userId }).populate(
        'likedUser',
        'name profileImage connectionGoal'
      ),
      Like.find({ likedUser: userId }).populate(
        'user',
        'name profileImage connectionGoal'
      ),
      Rewind.find({ userId }).populate('rewindedUserId', 'name profileImage'),
      Match.find({ $or: [{ user1: userId }, { user2: userId }] })
        .populate('user1', 'name profileImage')
        .populate('user2', 'name profileImage'),
    ]);

    
    const rewindCount = rewinds.length;
    const matchCount = matches.length;

    
    const formatUser = (userDoc, extra = {}) => ({
      _id: userDoc._id,
      name: userDoc.name,
      profileImage: userDoc.profileImage,
      connectionGoal: userDoc.connectionGoal,
      ...extra,
    });

    const response = {
      user: {
        ...formatUser(user),
        gender: user.gender,
        age: user.age,
        location: user.location,
        swipes: user.swipes || 0,
        totalRewinds: rewindCount,
        accountCreatedAt: user.createdAt,
        totalMatches: matchCount,
      },
      likesGiven: likesGiven
        .filter((l) => l.status === 'liked')
        .map((like) => ({
          ...formatUser(like.likedUser),
          status: like.status,
          category: like.category,
          createdAt: like.createdAt,
          matched: like.matched,
        })),
      superlikesGiven: likesGiven
        .filter((l) => l.status === 'superlike')
        .map((like) => ({
          ...formatUser(like.likedUser),
          status: like.status,
          category: like.category,
          createdAt: like.createdAt,
          matched: like.matched,
        })),
      likesReceived: likesReceived
        .filter((l) => l.status === 'liked')
        .map((like) => ({
          ...formatUser(like.user),
          status: like.status,
          category: like.category,
          createdAt: like.createdAt,
          matched: like.matched,
        })),
      superlikesReceived: likesReceived
        .filter((l) => l.status === 'superlike')
        .map((like) => ({
          ...formatUser(like.user),
          status: like.status,
          category: like.category,
          createdAt: like.createdAt,
          matched: like.matched,
        })),
      rewinds: rewinds.map((rewind) => ({
        _id: rewind._id,
        rewindedUser: rewind.rewindedUserId
          ? formatUser(rewind.rewindedUserId)
          : null,
        category: rewind.category,
        status: rewind.status,
        createdAt: rewind.createdAt,
        expiresAt: rewind.expiresAt,
      })),
      matches: matches.map((match) => ({
        _id: match._id,
        user1: formatUser(match.user1),
        user2: formatUser(match.user2),
        category: match.category,
        createdAt: match.createdAt,
      })),
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const unmatchUser = async (req, res) => {
  try {
    const { unmatchedUserId } = req.body;
    const userId = req.user._id;

    if (!unmatchedUserId) {
      return res.status(400).json({
        success: false,
        message: 'Unmatched user ID is required',
      });
    }

    const match = await Match.findOne({
      $or: [
        { user1: userId, user2: unmatchedUserId },
        { user1: unmatchedUserId, user2: userId },
      ],
    });

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    await User.findByIdAndUpdate(userId, {
      $pull: { matches: unmatchedUserId },
    });

    await User.findByIdAndUpdate(unmatchedUserId, {
      $pull: { matches: userId },
    });

    await Like.updateMany(
      {
        $or: [
          { user: userId, likedUser: unmatchedUserId },
          { user: unmatchedUserId, likedUser: userId },
        ],
      },
      {
        matched: false,
        hidden: true,
      }
    );

    await Match.findByIdAndDelete(match._id);

    return res.status(200).json({
      success: true,
      message:
        'Successfully unmatched user and hidden from future interactions',
    });
  } catch (error) {
    console.error('Error unmatching user:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message,
    });
  }
};

export const clearAllLikes = async (req, res) => {
  try {
    await Like.deleteMany({});

    await User.updateMany(
      {},
      {
        $set: {
          likesGiven: [],
          likesReceived: [],
          superlikesGiven: [],
          superlikesReceived: [],
          swipes: 0,
        },
      }
    );

    res.status(200).json({ message: 'All likes cleared successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const clearAllMatches = async (req, res) => {
  try {
    await Match.deleteMany({});

    await User.updateMany(
      {},
      {
        $set: {
          matches: [],
        },
      }
    );

    await Like.updateMany(
      {},
      {
        $set: {
          matched: false,
        },
      }
    );

    res.status(200).json({ message: 'All matches cleared successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

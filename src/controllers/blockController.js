import BlockedUser from '../models/blockedUserModel.js';
import User from '../models/userModel.js';

export const blockUser = async (req, res) => {
  try {
    const { blockedUserId } = req.body;
    const blockerUserId = req.user._id;

    if (!blockedUserId) {
      return res.status(400).json({ message: 'Blocked user ID is required' });
    }

    if (blockerUserId.toString() === blockedUserId.toString()) {
      return res.status(400).json({ message: 'You cannot block yourself' });
    }
    const blockedUser = await User.findById(blockedUserId);
    if (!blockedUser) {
      return res.status(404).json({ message: 'User to block not found' });
    }

    const existingBlock = await BlockedUser.findOne({
      blockerUserId,
      blockedUserId,
    });

    if (existingBlock) {
      return res.status(400).json({ message: 'User is already blocked' });
    }

    const newBlock = new BlockedUser({
      blockerUserId,
      blockedUserId,
    });

    await newBlock.save();

    res.status(201).json({ message: 'User blocked successfully' });
  } catch (error) {
    console.error('Block User Error:', error);
    res.status(500).json({ message: 'Server error while blocking user' });
  }
};

export const unblockUser = async (req, res) => {
  try {
    const { blockedUserId } = req.params;
    const blockerUserId = req.user._id;

    const block = await BlockedUser.findOneAndDelete({
      blockerUserId,
      blockedUserId,
    });

    if (!block) {
      return res.status(404).json({ message: 'Block not found' });
    }

    res.status(200).json({ message: 'User unblocked successfully' });
  } catch (error) {
    console.error('Unblock User Error:', error);
    res.status(500).json({ message: 'Server error while unblocking user' });
  }
};

export const getBlockedUsers = async (req, res) => {
  try {
    const blockerUserId = req.user._id;
    const blockedUsers = await BlockedUser.find({ blockerUserId })
      .populate('blockedUserId', 'name profileImage')
      .select('blockedUserId createdAt');

    res.status(200).json({
      message: 'Blocked users retrieved successfully',
      blockedUsers: blockedUsers.map((block) => ({
        user: block.blockedUserId,
        blockedAt: block.createdAt,
      })),
    });
  } catch (error) {
    console.error('Get Blocked Users Error:', error);
    res
      .status(500)
      .json({ message: 'Server error while retrieving blocked users' });
  }
};

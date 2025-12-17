import Warning from '../models/warningModel.js';
import User from '../models/userModel.js';
import Report from '../models/reportModel.js';

export const issueWarning = async (req, res) => {
  try {
    const { userId, message, reportId } = req.body;

    if (!userId || !message) {
      return res.status(400).json({
        message: 'User ID and warning message are required',
      });
    }

    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({ message: 'User not found' });
    }

    const newWarning = new Warning({
      userId,
      message,
      relatedReportId: reportId || null,
      delivered: false
    });

    await newWarning.save();
    const deletedReports = await Report.deleteMany({ reportedUserId: userId });

    return res.status(201).json({
      message: 'Warning issued successfully and reports cleared',
      warning: {
        _id: newWarning._id,
        userId: newWarning.userId,
        message: newWarning.message,
        createdAt: newWarning.createdAt,
      },
      deletedReportsCount: deletedReports.deletedCount,
    });
  } catch (error) {
    console.error('Error issuing warning:', error);
    return res.status(500).json({
      message: 'Server error while issuing warning',
      error: error.message,
    });
  }
};

export const getUserWarnings = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const warnings = await Warning.find({ userId, delivered: false })
      .sort({ createdAt: -1 })
      .lean();
    if (warnings.length > 0) {
      const warningIds = warnings.map((w) => w._id);
      await Warning.updateMany(
        { _id: { $in: warningIds } },
        { $set: { delivered: true } }
      );
    }

    return res.status(200).json(warnings);
  } catch (error) {
    console.error('Error fetching warnings:', error);
    return res.status(500).json({
      message: 'Server error while fetching warnings',
      error: error.message,
    });
  }
};


export const getAllWarnings = async (req, res) => {
  try {
    const { userId } = req.query;

    const filter = userId ? { userId } : {};

    const warnings = await Warning.find(filter)
      .populate('userId', 'name profileImage status')
      .sort({ createdAt: -1 })
      .lean();

    const count = await Warning.countDocuments(filter);

    return res.status(200).json({ count, warnings });
  } catch (error) {
    console.error('Error fetching warnings:', error);
    return res.status(500).json({
      message: 'Server error while fetching warnings',
      error: error.message,
    });
  }
};

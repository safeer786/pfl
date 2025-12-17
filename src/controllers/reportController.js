import Report from '../models/reportModel.js';
import BlockedUser from '../models/blockedUserModel.js';
import Like from '../models/likeModel.js';
import { Ban } from '../models/banModel.js';
import { dbFirebase } from '../utils/firebase.js';
import User from '../models/userModel.js';

export const reportUser = async (req, res) => {
  try {
    const {
      reporterUserId,
      reportedUserId,
      reportedPostId,
      email,
      description,
      reportType,
      reportSubType,
      reportAndBlock,
      hideOnly,
      blockOnly,
      category,
    } = req.body;

    if (hideOnly) {
      const existingLike = await Like.findOne({
        user: reporterUserId,
        likedUser: reportedUserId,
      });

      if (existingLike) {
        existingLike.hidden = true;
        await existingLike.save();
        return res.status(200).json({ message: 'User hidden successfully' });
      }

      const newLike = new Like({
        user: reporterUserId,
        likedUser: reportedUserId,
        status: 'disliked',
        category: category,
        hidden: true,
      });
      await newLike.save();
      return res.status(201).json({ message: 'User hidden successfully' });
    }

    if (blockOnly) {
      const existingBlock = await BlockedUser.findOne({
        blockerUserId: reporterUserId,
        blockedUserId: reportedUserId,
      });

      if (existingBlock) {
        return res.status(200).json({ message: 'User is already blocked' });
      }

      await BlockedUser.create({
        blockerUserId: reporterUserId,
        blockedUserId: reportedUserId,
      });
      return res.status(201).json({ message: 'User blocked successfully' });
    }

    let postData = null;
    let finalPostId = reportedPostId;

    if (reportedPostId) {
      const tryFetchPost = async (postId) => {
        try {
          const postRef = dbFirebase.ref(`posts/${postId}`);
          const snapshot = await postRef.once('value');
          return snapshot.val();
        } catch (error) {
          console.error(`Error fetching post ${postId}:`, error);
          return null;
        }
      };

      postData = await tryFetchPost(reportedPostId);

      if (!postData) {
        if (reportedPostId.startsWith('-')) {
          const withoutHyphen = reportedPostId.substring(1);
          postData = await tryFetchPost(withoutHyphen);
          if (postData) finalPostId = withoutHyphen;
        } else {
          const withHyphen = `-${reportedPostId}`;
          postData = await tryFetchPost(withHyphen);
          if (postData) finalPostId = withHyphen;
        }
      }

      if (!postData) {
        console.error('Post not found in Firebase after all attempts');
        return res.status(404).json({
          message: 'Post not found in Firebase',
          triedIds: [
            reportedPostId,
            reportedPostId.startsWith('-')
              ? reportedPostId.substring(1)
              : `-${reportedPostId}`,
          ],
        });
      }

      if (postData.userId !== reportedUserId) {
        return res.status(400).json({
          message: 'Post does not belong to the reported user',
          postOwner: postData.userId,
          reportedUser: reportedUserId,
        });
      }

      const existingDuplicateReport = await Report.findOne({
        reporterUserId,
        reportedUserId,
        reportedPostId: finalPostId,
      });

      if (existingDuplicateReport) {
        return res.status(200).json({
          message:
            'Admin is currently reviewing your previous report for this post',
        });
      }
    }

    const newReport = new Report({
      reporterUserId,
      reportedUserId,
      reportedPostId: finalPostId || null,
      email,
      description,
      reportType,
      reportSubType,
      reportCategory: reportedPostId ? 'Post' : 'User',
    });

    if (reportAndBlock && reportedUserId) {
      const existingBlock = await BlockedUser.findOne({
        blockerUserId: reporterUserId,
        blockedUserId: reportedUserId,
      });

      if (!existingBlock) {
        await BlockedUser.create({
          blockerUserId: reporterUserId,
          blockedUserId: reportedUserId,
        });
      }
    }

    const response = {
      message: reportedPostId
        ? 'Post reported successfully'
        : 'User reported successfully',
      reportId: newReport._id,
      reportedUserId: newReport.reportedUserId,
      reportType: newReport.reportType,
      reportSubType: newReport.reportSubType,
      reportCategory: newReport.reportCategory,
      description: newReport.description,
      createdAt: newReport.createdAt,
    };

    if (reportedPostId && postData) {
      response.reportedPost = {
        id: finalPostId,
        ...postData,
        createdAt: new Date(Number(postData.createdAt)).toISOString(),
      };
    }

    await newReport.save();
    return res.status(201).json(response);
  } catch (error) {
    console.error('Report Error:', error);
    return res.status(500).json({
      message: 'Server error while processing request',
      error: error.message,
    });
  }
};

export const getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reporterUserId', 'name profileImage connectionGoal status')
      .populate('reportedUserId', 'name profileImage connectionGoal status')
      .sort({ createdAt: -1 })
      .lean();

    if (!reports || reports.length === 0) {
      return res.status(404).json({ message: 'No reports found' });
    }

    const groupedReports = {};

    for (const report of reports) {
      const groupKey =
        report.reportCategory === 'Post' && report.reportedPostId
          ? `post_${report.reportedPostId}`
          : report.reportedUserId
          ? report.reportedUserId._id.toString()
          : 'anonymous';

      const banData = report.reportedUserId
        ? await Ban.findOne({
            userId: report.reportedUserId._id,
            isActive: true,
          })
        : null;

      const isBanned = !!banData;

      if (!groupedReports[groupKey]) {
        groupedReports[groupKey] = {
          _id: report._id,
          reportedUserId: report.reportedUserId,
          reportedPostId: report.reportedPostId,
          reportType: report.reportType,
          reportCategory: report.reportCategory,
          reporters: report.reporterUserId ? [report.reporterUserId] : [],
          description: report.description,
          createdAt: report.createdAt,
          totalReports: 1,
          email: report.email,
          isBanned: isBanned,
        };
      } else {
        groupedReports[groupKey].totalReports += 1;
        groupedReports[groupKey].isBanned = isBanned;

        if (report.reporterUserId) {
          const reporterExists = groupedReports[groupKey].reporters.some(
            (reporter) =>
              reporter &&
              reporter._id.toString() === report.reporterUserId._id.toString()
          );

          if (!reporterExists) {
            groupedReports[groupKey].reporters.push(report.reporterUserId);
          }
        }
      }
    }

    const consolidatedReports = Object.values(groupedReports);
    res.status(200).json(consolidatedReports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ message: 'Server error while fetching reports' });
  }
};

export const getReportsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const reports = await Report.find({ reportedUserId: userId })
      .populate(
        'reporterUserId',
        'name email profileImage connectionGoal status'
      )
      .populate(
        'reportedUserId',
        'name email profileImage connectionGoal status'
      )
      .sort({ createdAt: -1 })
      .exec();

   
    if (!reports || reports.length === 0) {
      return res.status(200).json([]); 
    }

    const enhancedReports = await Promise.all(
      reports.map(async (report) => {
        const reportObj = report.toObject();

        if (report.reportedPostId) {
          try {
            let postRef = dbFirebase.ref(`posts/${report.reportedPostId}`);
            let snapshot = await postRef.once('value');
            let postData = snapshot.val();
            if (!postData) {
              if (report.reportedPostId.startsWith('-')) {
                const noHyphenId = report.reportedPostId.substring(1);
                postRef = dbFirebase.ref(`posts/${noHyphenId}`);
                snapshot = await postRef.once('value');
                postData = snapshot.val();
              } else {
                const hyphenId = `-${report.reportedPostId}`;
                postRef = dbFirebase.ref(`posts/${hyphenId}`);
                snapshot = await postRef.once('value');
                postData = snapshot.val();
              }
            }

            if (postData) {
              reportObj.reportedPost = {
                id: report.reportedPostId,
                ...postData,
                createdAt: new Date(Number(postData.createdAt)).toISOString(),
                isValid: postData.userId === userId,
                verificationMessage:
                  postData.userId === userId
                    ? 'Post belongs to reported user'
                    : 'Warning: Post does not belong to reported user',
              };
            } else {
              reportObj.reportedPost = {
                id: report.reportedPostId,
                error: 'Post not found in database',
                isValid: false,
              };
            }
          } catch (firebaseError) {
            console.error('Firebase error:', firebaseError);
            reportObj.reportedPost = {
              id: report.reportedPostId,
              error: 'Error fetching post details',
              firebaseError: firebaseError.message,
              isValid: false,
            };
          }
        }

        return reportObj;
      })
    );

    res.status(200).json(enhancedReports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }
    res.status(500).json({ message: 'Server error while fetching reports' });
  }
};
export const ignoreReports = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }
    const deletedReports = await Report.deleteMany({ reportedUserId: userId });

    if (deletedReports.deletedCount === 0) {
      return res
        .status(404)
        .json({ message: 'No reports found for this user to ignore' });
    }

    res.status(200).json({
      message: 'All reports for the user have been ignored successfully',
      deletedCount: deletedReports.deletedCount,
    });
  } catch (error) {
    console.error('Error ignoring reports:', error);
    res.status(500).json({ message: 'Server error while ignoring reports' });
  }
};

export const handlePostAction = async (req, res) => {
  try {
    const { postId, action } = req.body;

    if (!postId || !action) {
      return res
        .status(400)
        .json({ message: 'Post ID and action are required' });
    }

    if (!['delete', 'clear'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action' });
    }

    if (action === 'delete') {
      let postRef = dbFirebase.ref(`posts/${postId}`);
      let snapshot = await postRef.once('value');
      let postExists = snapshot.exists();

      if (!postExists && !postId.startsWith('-')) {
        postRef = dbFirebase.ref(`posts/-${postId}`);
        snapshot = await postRef.once('value');
        postExists = snapshot.exists();
      }

      if (!postExists && postId.startsWith('-')) {
        postRef = dbFirebase.ref(`posts/${postId.substring(1)}`);
        snapshot = await postRef.once('value');
        postExists = snapshot.exists();
      }

      if (!postExists) {
        return res.status(404).json({ message: 'Post not found in Firebase' });
      }

      await postRef.remove();

      const deletedReports = await Report.deleteMany({
        reportedPostId: postId,
      });
      return res.status(200).json({
        message: 'Post deleted and reports cleared successfully',
        deletedReportCount: deletedReports.deletedCount,
      });
    }

    if (action === 'clear') {
      const deletedReports = await Report.deleteMany({
        reportedPostId: postId,
      });

      if (deletedReports.deletedCount === 0) {
        return res
          .status(404)
          .json({ message: 'No reports found for this post' });
      }

      return res.status(200).json({
        message: 'Post reports cleared successfully',
        deletedReportCount: deletedReports.deletedCount,
      });
    }
  } catch (error) {
    console.error('Error handling post action:', error);
    res
      .status(500)
      .json({ message: 'Server error while handling post action' });
  }
};

export const adminUnblockAll = async (req, res) => {
  try {
    const blockedRecords = await BlockedUser.find({}).lean();

    if (blockedRecords.length === 0) {
      return res.status(200).json({
        message: 'No blocked users found in the database',
        unblockedCount: 0,
        unblockedUsers: [],
      });
    }

    const userIds = [
      ...new Set([
        ...blockedRecords.map((record) => record.blockerUserId),
        ...blockedRecords.map((record) => record.blockedUserId),
      ]),
    ];

    const users = await User.find({ _id: { $in: userIds } })
      .select('_id name')
      .lean();

    const userNameMap = users.reduce((map, user) => {
      map[user._id.toString()] = user.name || 'Unknown User';
      return map;
    }, {});

    const unblockedUsers = blockedRecords.map((record) => ({
      blocker: {
        id: record.blockerUserId,
        name: userNameMap[record.blockerUserId] || 'Unknown User',
      },
      blocked: {
        id: record.blockedUserId,
        name: userNameMap[record.blockedUserId] || 'Unknown User',
      },
    }));

    const result = await BlockedUser.deleteMany({});

    return res.status(200).json({
      message: `Successfully unblocked ${result.deletedCount} user relationships`,
      unblockedCount: result.deletedCount,
      unblockedUsers,
    });
  } catch (error) {
    console.error('Admin Unblock All Error:', error);
    return res.status(500).json({
      message: 'Server error while processing unblock request',
      error: error.message,
    });
  }
};

import { Ban } from "../models/banModel.js";
import  Report  from "../models/reportModel.js";
export const viewAllBannedUsers = async (req, res) => {
  try {
    const bans = await Ban.find({ isActive: true }) 
      .sort({ bannedAt: -1 }) 
      .populate('userId', ' profileImage name  verified connectionGoal')         
      .populate('adminId', '');   

    res.status(200).json({
      message: "All currently banned users retrieved successfully",
      total: bans.length,
      data: bans
    });
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving banned users",
      error: error.message
    });
  }
};

export const banUser = async (req, res) => {
    try {
      const { userId, reason } = req.body;
      const adminId = req.admin.id; 
  
      if (!userId || !reason) {
        return res.status(400).json({ message: "User ID and Reason are required" });
      }
      const existingUser = await Ban.isUserBanned(userId);
      if (existingUser) {
        return res.status(400).json({ message: "User is already banned" });
      }
  
      const ban = await Ban.banUser(userId, adminId, reason);
      res.status(200).json({
        message: "User banned successfully",
        data: ban,
      });
    } catch (error) {
      res.status(500).json({ message: "Error banning user", error: error.message });
    }
  };
  
export const unBan = async (req, res) => {
  try {
    const { userId, reason } = req.body;
    const adminId = req.admin.id;

    if (!userId || !reason) {
      return res
        .status(400)
        .json({ message: 'User ID and Reason are required' });
    }

    const existingBan = await Ban.isUserBanned(userId);
    if (!existingBan) {
      return res.status(400).json({ message: 'User is not currently banned' });
    }

    // Step 1: Unban the user
    const unBan = await Ban.unbanUser(userId, adminId, reason);

    // Step 2: Delete all reports for this user
    await Report.deleteMany({ reportedUserId: userId });

    res.status(200).json({
      message: 'User Unbanned Successfully and all reports cleared',
      data: unBan,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error Unbanning User', error: error.message });
  }
};

export const banHistory = async (req,res)=>{
  try{
    const {userId} =req.params;
    const history = await Ban.find({userId})
    .sort({bannedAt:-1})
    .populate('adminId','username email')
    .populate('userId', 'name profileImage connectionGoal status');
    res.status(200).json({
      message:"Ban History Retrieved Successfully",
      total: history.length,
      data:history
    })
  }
  catch(error){
    res.status(500).json({message:"Error History Find", error:error.message});
  }
}
import Announcement from "../models/announcementModel.js";

export const createAnnouncement = async (req, res) => {
  try {
    const { title, message, isImportant, sentTo } = req.body;
    if (!title || !message || !sentTo) {
      return res.status(400).json({
        success: false,
        error: 'Title, message, and recipients are required',
      });
    }
    const announcement = new Announcement({
      title,
      message,
      isImportant: isImportant || false,
      sentTo,
    });

    await announcement.save();

    res.status(201).json({
      success: true,
      message: 'Successfully created',
      data: announcement,
    });
      
  } catch (error) {
    console.error('Error creating announcement:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};
  
export const getAllAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .sort({ createdAt: -1 }) 
    res.status(200).json({
      success: true,
      count: announcements.length,
      data: announcements,
    });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

export const updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message, isImportant, sentTo } = req.body;

    const updated = await Announcement.findByIdAndUpdate(
      id,
      {
        title,
        message,
        isImportant,
        sentTo,
        updatedAt: Date.now(),
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: 'Announcement not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Announcement updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('Error updating announcement:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};


export const deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Announcement.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Announcement not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Announcement deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting announcement:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};
  
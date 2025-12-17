import Matchmaker from '../models/matchMakerModel.js';

export const createMatchmaker = async (req, res) => {
  try {
    const { title, description, bannerImage, externalLinks } = req.body;

    if (!title || !description || !bannerImage || !externalLinks) {
      return res.status(400).json({
        success: false,
        message:
          'All fields (title, description, bannerImage, externalLinks) are required',
      });
    }

    try {
      new URL(bannerImage);
      new URL(externalLinks);
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: 'Invalid URL format for profileImage or redirectUrl',
      });
    }

    const newMatchmaker = new Matchmaker({
      title,
      description,
      bannerImage,
      externalLinks
    });

    const savedMatchmaker = await newMatchmaker.save();

    return res.status(201).json({
      success: true,
      message: 'Matchmaker created successfully',
      data: savedMatchmaker,
    });
  } catch (error) {
    console.error('Error creating matchmaker:', error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Matchmaker with similar details already exists',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};
export const getAllMatchmakers = async (req, res) => {
  try {
    const matchmakers = await Matchmaker.find().sort({ createdAt: -1 }); 
    return res.status(200).json({
      success: true,
      message: 'Matchmakers fetched successfully',
      data: matchmakers,
    });
  } catch (error) {
    console.error('Error fetching matchmakers:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};
export const updateMatchmaker = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, bannerImage, externalLinks } = req.body;

    if (!title || !description || !bannerImage || !externalLinks) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required for update',
      });
    }

    try {
      new URL(bannerImage);
      new URL(externalLinks);
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: 'Invalid URL format for bannerImage or externalLinks',
      });
    }

    const updatedMatchmaker = await Matchmaker.findByIdAndUpdate(
      id,
      { title, description, bannerImage, externalLinks },
      { new: true, runValidators: true }
    );

    if (!updatedMatchmaker) {
      return res.status(404).json({
        success: false,
        message: 'Matchmaker not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Matchmaker updated successfully',
      data: updatedMatchmaker,
    });
  } catch (error) {
    console.error('Error updating matchmaker:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};
export const deleteMatchmaker = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedMatchmaker = await Matchmaker.findByIdAndDelete(id);

    if (!deletedMatchmaker) {
      return res.status(404).json({
        success: false,
        message: 'Matchmaker not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Matchmaker deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting matchmaker:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};
    
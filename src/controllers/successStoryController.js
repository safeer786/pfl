// POST /api/success-stories
import SuccessStory from '../models/successStoryModel.js';
import Match from '../models/matchModel.js';

export const submitSuccessStory = async (req, res) => {
  try {
    const { matchId, videoUrl, description } = req.body;
    const userId = req.user._id;

    const match = await Match.findById(matchId);
    if (!match || (match.user1.toString() !== userId.toString() && match.user2.toString() !== userId.toString())) {
      return res.status(403).json({ message: 'Unauthorized to submit for this match' });
    }

    const story = new SuccessStory({
      match: matchId,
      submittedBy: userId,
      videoUrl,
      description,
      status: 'pending',
    });

    await story.save();
    res.status(201).json({ message: 'Success story submitted for review.', story });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const getAllSuccessStories = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const stories = await SuccessStory.find(filter)
      .populate('submittedBy', 'name profileImage')
      .populate('match');
    res.status(200).json(stories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const reviewSuccessStory = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const story = await SuccessStory.findById(id);
    if (!story) return res.status(404).json({ message: 'Success story not found' });

    story.status = status;
    story.reviewedAt = new Date();

    await story.save();
    res.status(200).json({ message: `Story ${status}`, story });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getApprovedSuccessStoriesByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const stories = await SuccessStory.find({
      submittedBy: userId,
      status: 'approved',
    })
      .sort({ reviewedAt: -1 })
      .populate('submittedBy', 'name profileImage')
      .populate('match');

    res.status(200).json(stories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


import { DatingTip } from '../models/datingtipModel.js';
import transformUrlsToCDN from '../utils/cdnUtils.js';

export const createContent = async (req, res) => {
  try {
    const { title, category, content, coverImageUrl } = req.body;

    if (!title || !category || !content) {
      return res
        .status(400)
        .json({ message: 'Title, category, and content are required.' });
    }
    const cdncoverImageUrl = transformUrlsToCDN(coverImageUrl);
    const newContent = await DatingTip.create({
      title,
      category,
      content,
      coverImageUrl: cdncoverImageUrl,
    });
    res
      .status(201)
      .json({ message: 'Datingtip created successfully', data: newContent });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error creating content', error: error.message });
  }
};

export const updateContent = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, content, coverImageUrl } = req.body;
    const cdncoverImageUrl = transformUrlsToCDN(coverImageUrl);
    const updated = await DatingTip.findByIdAndUpdate(
      id,
      { title, category, content, coverImageUrl: cdncoverImageUrl },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Content not found' });

    res
      .status(200)
      .json({ message: 'Datingtip updated successfully', data: updated });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error updating content', error: error.message });
  }
};

export const deleteContent = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await DatingTip.findByIdAndDelete(id);

    if (!deleted) return res.status(404).json({ message: 'Content not found' });

    res
      .status(200)
      .json({ message: 'Datingtip deleted successfully', data: deleted });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error deleting content', error: error.message });
  }
};

export const getAllContent = async (req, res) => {
  try {
    const contents = await DatingTip.find().sort({ createdAt: -1 });
    res.status(200).json({
      message: 'Datingtip fetched successfully',
      total: contents.length,
      data: contents,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error fetching content', error: error.message });
  }
};

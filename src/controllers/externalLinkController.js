import { ExternalLink } from '../models/linkModel.js';

export const createExternalLink = async (req, res) => {
  try {
    const { title, url, description } = req.body;

    if (!title || !url) {
      return res.status(400).json({ message: 'Title and URL are required.' });
    }

    const link = await ExternalLink.create({ title, url, description });
    res.status(201).json({ message: 'Link created successfully', data: link });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error creating link', error: error.message });
  }
};

export const updateExternalLink = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, url, description } = req.body;

    const updated = await ExternalLink.findByIdAndUpdate(
      id,
      { title, url, description },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Link not found' });

    res
      .status(200)
      .json({ message: 'Link updated successfully', data: updated });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error updating link', error: error.message });
  }
};

export const deleteExternalLink = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await ExternalLink.findByIdAndDelete(id);

    if (!deleted) return res.status(404).json({ message: 'Link not found' });

    res
      .status(200)
      .json({ message: 'Link deleted successfully', data: deleted });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error deleting link', error: error.message });
  }
};

export const getAllExternalLinks = async (req, res) => {
  try {
    const links = await ExternalLink.find().sort({ createdAt: -1 });
    res.status(200).json({
      message: 'Links fetched successfully',
      total: links.length,
      data: links,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error fetching links', error: error.message });
  }
};

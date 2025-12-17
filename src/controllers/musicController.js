import Music from '../models/musicModel.js';
import transformUrlsToCDN from '../utils/cdnUtils.js';

export const createMusic = async (req, res) => {
  try {
    const { category, fileUrl } = req.body;

    const transformedFileUrl = transformUrlsToCDN(fileUrl);

    const newMusic = new Music({
      category,
      fileUrl: transformedFileUrl,
    });

    await newMusic.save();

    res.status(201).json(newMusic);
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error creating music record', error: error.message });
  }
};

export const getAllMusic = async (req, res) => {
  try {
    const music = await Music.find().sort({ createdAt: -1 });
    res.status(200).json(music);
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error fetching music', error: error.message });
  }
};

export const deleteMusic = async (req, res) => {
  try {
    const { id } = req.params;

    const music = await Music.findByIdAndDelete(id);
    if (!music) {
      return res.status(404).json({ message: 'Music not found' });
    }

    res.status(200).json({ message: 'Music deleted successfully' });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error deleting music', error: error.message });
  }
};

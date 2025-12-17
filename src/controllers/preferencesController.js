import models from '../models/preferencesModel.js';
const {
  Preferences,
  PreferenceItem,
  Cause,
  ValuesInAPerson,
  LoveQuestion,
  Prompt,
  Pets,
  Sports,
} = models;
import fs from 'fs';
import path from 'path';

export const getPreferences = async (req, res) => {
  try {
    const preferences = await Preferences.findOne()
      .populate('interests')
      .populate('causes')
      .populate('valuesInAPerson')
      .populate('loveQuestions')
      .populate('prompts')
      .populate('pets')
      .populate('sports');

    if (!preferences) {
      return res.status(404).json({ message: 'Preferences not found' });
    }

    res.status(200).json(preferences);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addPreferenceItem = async (req, res) => {
  const { type, name, title, question } = req.body;

  if (
    ![
      'interests',
      'causes',
      'valuesInAPerson',
      'pets',
      'sports',
      'loveQuestions',
      'prompts',
    ].includes(type)
  ) {
    return res.status(400).json({ message: 'Invalid type provided' });
  }

  try {
    let preferences = await Preferences.findOne();
    if (!preferences) {
      return res
        .status(404)
        .json({ message: 'Preferences document not found' });
    }

    let newItem;
    if (type === 'interests') {
      newItem = await PreferenceItem.create({
        name,
        image: req.files?.['interestImage']
          ? `uploads/interests/${req.files['interestImage'][0].filename}`
          : undefined,
      });
    } else if (type === 'causes') {
      newItem = await Cause.create({ name });
    } else if (type === 'valuesInAPerson') {
      newItem = await ValuesInAPerson.create({ name });
    } else if (type === 'pets') {
      newItem = await Pets.create({
        name,
        image: req.files?.['petImage']
          ? `uploads/pets/${req.files['petImage'][0].filename}`
          : undefined,
      });
    } else if (type === 'sports') {
      newItem = await Sports.create({
        name,
        image: req.files?.['sportImage']
          ? `uploads/sports/${req.files['sportImage'][0].filename}`
          : undefined,
      });
    } else if (type === 'loveQuestions') {
      newItem = await LoveQuestion.create({ title });
    } else if (type === 'prompts') {
      newItem = await Prompt.create({ question });
    }

    preferences[type].push(newItem._id);
    await preferences.save();

    res.status(201).json(preferences);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePreferenceItem = async (req, res) => {
  const { type, itemId } = req.params;
  const { name, title, question } = req.body;

  if (
    ![
      'interests',
      'causes',
      'valuesInAPerson',
      'pets',
      'sports',
      'loveQuestions',
      'prompts',
    ].includes(type)
  ) {
    return res.status(400).json({ message: 'Invalid type provided' });
  }

  try {
    let model = {
      interests: PreferenceItem,
      causes: Cause,
      valuesInAPerson: ValuesInAPerson,
      pets: Pets,
      sports: Sports,
      loveQuestions: LoveQuestion,
      prompts: Prompt,
    }[type];

    const item = await model.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (type === 'loveQuestions') {
      item.title = title || item.title;
    } else if (type === 'prompts') {
      item.question = question || item.question;
    } else {
      item.name = name || item.name;
    }

    const imageField =
      type === 'interests'
        ? 'interestImage'
        : type === 'pets'
        ? 'petImage'
        : 'sportImage';
    if (
      ['interests', 'pets', 'sports'].includes(type) &&
      req.files?.[imageField]
    ) {
      if (item.image) {
        const oldImagePath = path.join(process.cwd(), item.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      const filename = req.files[imageField][0].filename;
      item.image = `http://13.59.115.18/uploads/${type}/${filename}`;
    }

    await item.save();
    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePreferenceItem = async (req, res) => {
  const { type, itemId } = req.params;

  if (
    ![
      'interests',
      'causes',
      'valuesInAPerson',
      'pets',
      'sports',
      'loveQuestions',
      'prompts',
    ].includes(type)
  ) {
    return res.status(400).json({ message: 'Invalid type provided' });
  }

  try {
    let model = {
      interests: PreferenceItem,
      causes: Cause,
      valuesInAPerson: ValuesInAPerson,
      pets: Pets,
      sports: Sports,
      loveQuestions: LoveQuestion,
      prompts: Prompt,
    }[type];

    const item = await model.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (['interests', 'pets', 'sports'].includes(type) && item.image) {
      const imagePath = path.join(process.cwd(), item.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await model.findByIdAndDelete(itemId);
    await Preferences.updateOne({ $pull: { [type]: itemId } });

    res.status(200).json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

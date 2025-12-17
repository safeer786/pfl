import Events from '../models/eventModel.js';
import cron from 'node-cron';
import  transformUrlsToCDN  from '../utils/cdnUtils.js';

export const updateExpiredEvents = async () => {
  try {
    const now = new Date();

    const deletionResult = await Events.deleteMany({
      date: { $lt: now },
      deleteAfterExpiry: true,
    });

    const expirationResult = await Events.updateMany(
      {
        date: { $lt: now },
        isExpired: false,
        deleteAfterExpiry: false,
      },
      { $set: { isExpired: true } }
    );

    return {
      deletedCount: deletionResult.deletedCount,
      expiredCount: expirationResult.modifiedCount,
    };
  } catch (error) {
    console.error('Error updating expired events:', error);
    throw error;
  }
};

cron.schedule('0 0 * * *', async () => {
  console.log('Running scheduled event expiration check...');
  await updateExpiredEvents();
});

cron.schedule('0 * * * *', async () => {
  console.log('Running hourly event expiration check...');
  await updateExpiredEvents();
});

export const createEvents = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      bannerImage,
      date,
      externalLinks,
      deleteAfterExpiry,
    } = req.body;

    if (new Date(date) <= new Date()) {
      return res
        .status(400)
        .json({ message: 'Event date must be in the future' });
    }
    const cdnUrl = transformUrlsToCDN(bannerImage);
    const newEvent = new Events({
      title,
      description,
      location,
      bannerImage: cdnUrl,
      date,
      externalLinks: externalLinks || '',
      deleteAfterExpiry: deleteAfterExpiry || false,
      isExpired: false,
    });

    await newEvent.save();
    res.status(201).json({ message: 'Successfully created', event: newEvent });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(400).json({
      message: 'Failed to create event',
      error: error.message,
    });
  }
};

export const getAllEvents = async (req, res) => {
  try {
    const { showExpired } = req.query;
    await Events.updateMany(
      { date: { $lt: new Date() }, isExpired: false },
      { $set: { isExpired: true } }
    );

    let query = {};
    if (!showExpired || showExpired === 'false') {
      query = {
        $or: [{ date: { $gte: new Date() } }, { isExpired: false }],
      };
    }

    const events = await Events.find(query).sort({ date: 1 });
    res.status(200).json({ events });
  } catch (error) {
    console.error('Error getting events:', error);
    res.status(400).json({
      message: 'Failed to get events',
      error: error.message,
    });
  }
};

export const updateEvents = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      location,
      date,
      bannerImage,
      externalLinks,
      deleteAfterExpiry,
    } = req.body;

    if (date && new Date(date) < new Date()) {
      return res.status(400).json({ message: 'Cannot set date in the past' });
    }
    const  cdnUrl = transformUrlsToCDN(bannerImage);
    const updateData = {
      title,
      description,
      location,
      bannerImage: cdnUrl,
      date,
      externalLinks: externalLinks || '',
      deleteAfterExpiry:
        deleteAfterExpiry !== undefined ? deleteAfterExpiry : false,
      updatedAt: Date.now(),
    };

    if (date && new Date(date) > new Date()) {
      updateData.isExpired = false;
    }

    const updatedEvent = await Events.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (updatedEvent.date < new Date() && !updatedEvent.isExpired) {
      updatedEvent.isExpired = true;
      await updatedEvent.save();
    }

    res.status(200).json({
      message: 'Updated successfully',
      event: updatedEvent,
    });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(400).json({
      message: 'Error in update',
      error: error.message,
    });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Events.findByIdAndDelete(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.status(200).json({ message: 'Event successfully deleted' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(400).json({
      message: 'Error deleting event',
      error: error.message,
    });
  }
};

export const checkExpiredEvents = async (req, res) => {
  try {
    const result = await updateExpiredEvents();
    res.status(200).json({
      message: 'Expired events checked',
      expiredCount: result.expiredCount,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error('Error checking expired events:', error);
    res.status(500).json({
      message: 'Error checking expired events',
      error: error.message,
    });
  }
};
export const getOnlyExpiredEvents = async (req, res) => {
  try {
    const expiredEvents = await Events.find({ isExpired: true }).sort({
      date: -1,
    });
    res.status(200).json({ events: expiredEvents });
  } catch (error) {
    console.error('Error getting expired events:', error);
    res.status(500).json({
      message: 'Failed to get expired events',
      error: error.message,
    });
  }
};

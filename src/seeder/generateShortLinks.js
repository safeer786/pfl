import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/userModel.js';

dotenv.config();

async function generateShortLinkForArtists() {
  try {
    const artists = await User.find();
    for (let i = 0; i < artists.length; i++) {
      let stageName = artists[i].name.replace(/\s+/g, '').toLowerCase();
      const originalStageName = stageName;

      let exists = await User.findOne({
        shortlink: stageName,
        _id: { $ne: artists[i]._id },
      });

      let count = 1;
      while (exists) {
        stageName = originalStageName + count;
        exists = await User.findOne({
          shortlink: stageName,
          _id: { $ne: artists[i]._id },
        });
        count++;
      }

      artists[i].shortlink = stageName;
      await artists[i].save();
    }
    console.log('Shortlinks generated for all artists.');
  } catch (err) {
    console.error('Error generating shortlinks:', err);
  } finally {
    mongoose.connection.close();
  }
}

// ✅ Connect to DB and then run the function
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('Connected to MongoDB');
    generateShortLinkForArtists();
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });

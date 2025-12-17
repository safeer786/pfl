import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbFirebase } from './firebase.js';
import User from '../models/userModel.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const parseArray = (data) => {
  try {
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') return data;
    if (typeof data === 'string') {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : parsed || [];
    }

    return [];
  } catch (error) {
    // If parsing fails, return empty array instead of throwing
    return [];
  }
};

export const getIds = async (model, names) => {
  const items = await model.find({ name: { $in: names } }).select('_id');
  return items.map((item) => item._id);
};

export const deleteUploadedFiles = (filePaths) => {
  if (!Array.isArray(filePaths) || filePaths.length === 0) {
    console.warn('⚠️ No files to delete.');
    return;
  }

  filePaths.forEach((filePath) => {
    try {
      if (!filePath || typeof filePath !== 'string') {
        console.warn(`⚠️ Skipping invalid file path:`, filePath);
        return;
      }

      let fileName;
      if (filePath.startsWith('http')) {
        fileName = path.basename(new URL(filePath).pathname);
      } else {
        fileName = path.basename(filePath);
      }

      const fullPath = path.join(__dirname, '../../uploads', fileName);

      if (fs.existsSync(fullPath)) {
        fs.unlink(fullPath, (err) => {
          if (err) {
            console.error(`❌ Failed to delete: ${fullPath}`, err);
          } else {
            console.log(`✅ Successfully deleted: ${fullPath}`);
          }
        });
      } else {
        console.warn(`⚠️ File not found: ${fullPath}`);
      }
    } catch (error) {
      console.error(`❌ Error processing ${filePath}:`, error);
    }
  });
};

export const createUserInFirebase = async (userId, name, profilepic) => {
  const db = dbFirebase;
  const stringId = userId.toString();
  const userRef = db.ref(`users/${userId}`);
  const snapshot = await userRef.once('value');
  if (snapshot.exists()) {
    await userRef.update({
      userName: name,
      userProfilePic: profilepic,
    });
  } else {
    await userRef.set({
      userId: stringId,
      userName: name,
      userProfilePic: profilepic,
    });
  }
};

const migrateAllUsersInBulk = async () => {
  try {
    const db = dbFirebase;
    const users = await User.find();
    const updates = {};

    users.forEach((user) => {
      const userId = user._id.toString();
      updates[`users/${userId}`] = {
        userId,
        userName: user.name,
        userProfilePic: user.profileImage,
      };
    });

    await db.ref().update(updates);

    console.log(`✅ Successfully migrated ${users.length} users in bulk.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Bulk migration failed:', error);
    process.exit(1);
  }
};

// migrateAllUsersInBulk();
export async function generateShortLinkForArtist(id) {
  try {
    const user = await User.findById(id);
    if (!user) {
      console.log('User not found with ID:', id);
      return;
    }
    let baseStageName = user.name.replace(/\s+/g, '').toLowerCase();
    let stageName = baseStageName;
    let count = 1;
    // Check if the shortlink already exists and isn't owned by the same user
    let exists = await User.findOne({
      shortlink: stageName,
      _id: { $ne: user._id },
    });
    while (exists) {
      stageName = `${baseStageName}${count}`;
      exists = await User.findOne({
        shortlink: stageName,
        _id: { $ne: user._id },
      });
      count++;
    }
    // Update the user with the unique shortlink
    user.shortlink = stageName;
    await user.save();
    console.log(`Shortlink "${stageName}" generated for user: ${user.name}`);
  } catch (error) {
    console.error('Error generating shortlink:', error);
  }
}

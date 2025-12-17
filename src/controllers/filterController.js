// import Filter from '../models/filterModel.js';
import UserFilter from '../models/filterModel.js';

export const getUserFilter = async (req, res) => {
  try {
    let filter = await UserFilter.findOne({ userId: req.user.id });

    if (!filter) {
      try {
        filter = await UserFilter.create({
          userId: req.user.id,
          maxDistance: null,
          gender: null,
          ageRange: { min: 18, max: 25 },
          verified: false,
          interests: [],
          language: 'English',
          relationshipGoals: [],
          religion: null,
          profession: { jobTitle: null, incomeRange: null },
          smoking: null,
          drinking: null,
          havingKids: null,
          wantKids: null,
          location: null,
          height: { min: null, max: null },
        });
      } catch (createError) {
        if (createError.code === 11000) {
          filter = await UserFilter.findOne({ userId: req.user.id });
          if (filter) {
            return res.status(200).json({ success: true, filter });
          }
        }
        console.error('Error creating filter:', createError);
        return res.status(500).json({
          success: false,
          message: 'Failed to create user filter',
          error: createError.message,
        });
      }
    }

    res.status(200).json({ success: true, filter });
  } catch (error) {
    console.error('Error in getUserFilter:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user filter',
      error: error.message,
    });
  }
};

export const createFilter = async (req, res) => {
  try {
    const {
      maxDistance,
      gender,
      ageMin,
      ageMax,
      verified,
      interests,
      language,
      relationshipGoals,
      religion,
      profession,
      smoking,
      drinking,
      havingKids,
      wantKids,
      location,
      heightMin,
      heightMax,
    } = req.body;

    const filterData = {
      userId: req.user._id,
      maxDistance,
      gender,
      ageRange: { min: ageMin, max: ageMax },
      verified,
      interests,
      language,
      relationshipGoals,
      religion,
      profession,
      smoking,
      drinking,
      havingKids,
      wantKids,
      location,
      height: { min: heightMin, max: heightMax },
    };

    const filter = await UserFilter.create(filterData);

    res.status(201).json({ success: true, filter });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create user filter',
      error: error.message,
    });
  }
};

export const updateUserFilter = async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields provided for update',
      });
    }

    const validFields = [
      'maxDistance',
      'gender',
      'ageRange',
      'verified',
      'interests',
      'language',
      'relationshipGoals',
      'religion',
      'profession',
      'smoking',
      'drinking',
      'havingKids',
      'wantKids',
      'location',
      'height',
    ];

    const updateObj = {};
    for (const key in req.body) {
      if (validFields.includes(key)) {
        if (key === 'height' && typeof req.body.height === 'object') {
          updateObj['height.min'] = req.body.height.min;
          updateObj['height.max'] = req.body.height.max;
        } else if (
          key === 'ageRange' &&
          typeof req.body.ageRange === 'object'
        ) {
          updateObj['ageRange.min'] = req.body.ageRange.min;
          updateObj['ageRange.max'] = req.body.ageRange.max;
        } else {
          updateObj[key] = req.body[key];
        }
      }
    }

    if (Object.keys(updateObj).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid filter fields provided for update',
      });
    }

    const updatedFilter = await UserFilter.findOneAndUpdate(
      { userId: req.user._id },
      { $set: updateObj },
      { new: true, upsert: true }
    );

    res.status(200).json({ success: true, filter: updatedFilter });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        error: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update user filter',
      error: error.message,
    });
  }
};

export const resetUserFilter = async (req, res) => {
  try {
    const defaultFilter = await UserFilter.findOneAndUpdate(
      { userId: req.user._id },
      {
        $set: {
          maxDistance: null,
          gender: null,
          ageRange: { min: 18, max: 100 },
          verified: false,
          interests: [],
          language: 'English',
          relationshipGoals: [],
          religion: null,
          profession: { jobTitle: null, incomeRange: null },
          smoking: null,
          drinking: null,
          havingKids: null,
          wantKids: null,
          location: null,
          height: { min: null, max: null },
        },
      },
      { new: true }
    );

    if (!defaultFilter) {
      return res.status(404).json({
        success: false,
        message: 'Filter not found',
      });
    }

    res.status(200).json({ success: true, filter: defaultFilter });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to reset user filter',
      error: error.message,
    });
  }
};

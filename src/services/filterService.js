// services/filterService.js
import UserFilter from '../models/filterModel.js';

class FilterService {
  // Get or create filter for user
  static async getOrCreateFilter(userId) {
    let filter = await UserFilter.findOne({ userId });

    if (!filter) {
      filter = new UserFilter({ userId });
      await filter.save();
    }

    return filter;
  }

  // Update user filter
  static async updateFilter(userId, updateData) {
    const filter = await this.getOrCreateFilter(userId);

    const updates = {};
    if (updateData.maxDistance !== undefined)
      updates.maxDistance = updateData.maxDistance;
    if (updateData.gender !== undefined) updates.gender = updateData.gender;
    if (updateData.verified !== undefined)
      updates.verified = updateData.verified;

    if (updateData.ageMin !== undefined || updateData.ageMax !== undefined) {
      updates.ageRange = {
        min:
          updateData.ageMin !== undefined
            ? updateData.ageMin
            : filter.ageRange.min,
        max:
          updateData.ageMax !== undefined
            ? updateData.ageMax
            : filter.ageRange.max,
      };
    }

    if (updateData.interests !== undefined) {
      updates.interests = updateData.interests;
    }

    if (updateData.language !== undefined) {
      updates.language = updateData.language;
    }

    updates.lastUpdated = new Date();

    const updatedFilter = await UserFilter.findOneAndUpdate(
      { userId },
      { $set: updates },
      { new: true }
    );

    return updatedFilter;
  }

  // Get filter values for query construction
  static async getFilterValues(userId) {
    const filter = await this.getOrCreateFilter(userId);

    return {
      maxDistance: filter.maxDistance,
      gender: filter.gender,
      ageMin: filter.ageRange.min,
      ageMax: filter.ageRange.max,
      verified: filter.verified,
      interests: filter.interests,
      language: filter.language,
    };
  }
}

export default FilterService;

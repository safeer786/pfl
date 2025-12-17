// models/UserFilter.js
import mongoose from 'mongoose';
const UserFilterSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    maxDistance: {
      type: Number,
      default: null,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', null],
      default: null,
    },
    ageRange: {
      min: { type: Number, default: 18 },
      max: { type: Number, default: 25 },
    },
    verified: {
      type: Boolean,
      default: false,
    },
    interests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Interest',
      },
    ],
    language: {
      type: String,
      default: 'English',
    },

    relationshipGoals: [{ type: String }], // matches `hopingToFind`
    religion: { type: String },
    profession: {
      jobTitle: { type: String },
      incomeRange: { type: String },
    },
    smoking: { type: String },
    drinking: { type: String },
    havingKids: { type: String },
    wantKids: { type: String },
    location: { type: String },
    height: {
      min: { type: Number, default: null },
      max: { type: Number, default: null },
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const UserFilter = mongoose.model('UserFilter', UserFilterSchema);
export default UserFilter;

import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  reporterUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reportedUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  email: { type: String },
  description: { type: String },
  reportType: {
    type: String,
  },
  reportSubType: { type: String },
  reportedPostId: { type: String },
  reportCategory: { type: String },
  createdAt: { type: Date, default: Date.now },
});

const Report = mongoose.model('Report', reportSchema);

export default Report;

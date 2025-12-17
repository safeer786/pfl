import mongoose from 'mongoose';

const warningSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  relatedReportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report',
  },
  delivered: { type: Boolean, default: false },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Warning = mongoose.model('Warning', warningSchema);

export default Warning;

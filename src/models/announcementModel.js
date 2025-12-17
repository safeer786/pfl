import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    isImportant: {
      type: Boolean,
      default: false,
    },
    sentTo: {
      type: [String],
      required: true,
      validate: {
        validator: function (v) {
          return v.length > 0;
        },
        message: 'At least one recipient tier is required',
      },
    },
    category: {
      type: String,
      enum: ['announcement'],
      default: 'announcement',
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

announcementSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

announcementSchema.index({ isImportant: 1 });
announcementSchema.index({ createdAt: -1 });
announcementSchema.index({ sentTo: 1 });

const Announcement = mongoose.model('Announcement', announcementSchema);

export default Announcement;

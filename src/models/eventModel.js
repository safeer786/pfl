import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  externalLinks: {
    type: String,
    default: '',
  },
  deleteAfterExpiry: { type: Boolean, default: false },
  isExpired: {
    type: Boolean,
    default: false,
  },
  bannerImage: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    enum: ['event'],
    default: 'event',
    required: true
  },  
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

eventSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

const Events = mongoose.model('Events', eventSchema);

export default Events;

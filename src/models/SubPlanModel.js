import mongoose from 'mongoose';

const subscriptionPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      enum: ['Silver', 'Gold', 'Diamond', 'Platinum'], 
      unique: true,
    },
    description: String,

    price: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'USD',
    },

    billingCycles: [
      {
        type: String,
        enum: ['weekly', 'monthly', 'quarterly', 'yearly'],
        required: true,
      },
    ],
    duration: {
      type: Number,
      required: true,
    },
    trialPeriod: {
      type: Number,
      default: 0,
    },

    giftLimits: {
      roses: {
        daily: { type: Number, default: 0 },
        weekly: { type: Number, default: 0 },
        monthly: { type: Number, default: 0 },
      },
      bouquets: {
        daily: { type: Number, default: 0 },
        weekly: { type: Number, default: 0 },
        monthly: { type: Number, default: 0 },
      },
     
    },

    features: {
      advancedFilters: {
        type: Boolean,
        default: false,
      },
      globalLocation: {
        type: Boolean,
        default: false,
      },
      unlimitedLikes: {
        type: Boolean,
        default: false,
      },
      superSwipes: {
        enabled: { type: Boolean, default: false },
        allowance: { type: Number, default: 0 }, 
      },
      profileBoosts: {
        enabled: { type: Boolean, default: false },
        frequency: { type: String }, 
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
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


subscriptionPlanSchema.virtual('tierLevel').get(function () {
  const tierOrder = { Silver: 1, Gold: 2, Diamond: 3, Platinum: 4 };
  return tierOrder[this.name];
});

subscriptionPlanSchema.pre('save', function (next) {
  this.updatedAt = Date.now();

  if (this.name === 'Platinum' && !this.features.globalLocation) {
    throw new Error('Platinum tier must have global location access');
  }

  if (this.isModified('giftLimits') || this.isModified('features')) {
 
  }

  next();
});

subscriptionPlanSchema.index({ name: 1 });
subscriptionPlanSchema.index({ price: 1 }); 
subscriptionPlanSchema.index({ 'features.unlimitedLikes': 1 }); 

export default mongoose.model('SubscriptionPlan', subscriptionPlanSchema);

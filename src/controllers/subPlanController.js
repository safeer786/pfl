import SubscriptionPlan from '../models/SubPlanModel.js';

export const createSubscriptionPlan = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      currency,
      billingCycles,
      duration,
      trialPeriod,
      giftLimits,
      features,
      isActive,
      isFeatured,
    } = req.body;

    const subscriptionPlan = new SubscriptionPlan({
      name,
      description,
      price,
      currency: currency || 'USD',
      billingCycles: billingCycles || ['monthly'],
      duration,
      trialPeriod: trialPeriod || 0,
      giftLimits: {
        roses: {
          daily: giftLimits?.roses?.daily || 0,
          weekly: giftLimits?.roses?.weekly || 0,
          monthly: giftLimits?.roses?.monthly || 0,
        },
        bouquets: {
          daily: giftLimits?.bouquets?.daily || 0,
          weekly: giftLimits?.bouquets?.weekly || 0,
          monthly: giftLimits?.bouquets?.monthly || 0,
        },
      },
      features: {
        advancedFilters: features?.advancedFilters || false,
        globalLocation: features?.globalLocation || false,
        unlimitedLikes: features?.unlimitedLikes || false,
        superSwipes: {
          enabled: features?.superSwipes?.enabled || false,
          allowance: features?.superSwipes?.allowance || 0,
        },
        profileBoosts: {
          enabled: features?.profileBoosts?.enabled || false,
          frequency: features?.profileBoosts?.frequency,
        },
      },
      isActive: isActive !== undefined ? isActive : true,
      isFeatured: isFeatured || false,
    });

    await subscriptionPlan.save();
    res.status(201).json({
      message: 'Subscription plan created successfully',
      subscriptionPlan,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ error: 'Subscription plan with this name already exists' });
    }
    res.status(400).json({ error: error.message });
  }
};

export const getAllSubscriptionPlans = async (req, res) => {
  try {
    const subscriptionPlans = await SubscriptionPlan.find();
    res.status(200).json({
      message: 'Subscription plans fetched successfully',
      subscriptionPlans,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getSubscriptionPlanById = async (req, res) => {
  try {
    const { id } = req.params;
    const subscriptionPlan = await SubscriptionPlan.findById(id);
    if (!subscriptionPlan) {
      return res.status(404).json({ error: 'Subscription plan not found' });
    }
    res.status(200).json({
      message: 'Subscription plan fetched successfully',
      subscriptionPlan,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateSubscriptionPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      price,
      currency,
      billingCycles,
      duration,
      trialPeriod,
      giftLimits,
      features,
      isActive,
      isFeatured,
    } = req.body;

    const subscriptionPlan = await SubscriptionPlan.findByIdAndUpdate(
      id,
      {
        name,
        description,
        price,
        currency,
        billingCycles,
        duration,
        trialPeriod,
        giftLimits: giftLimits && {
          roses: {
            daily: giftLimits?.roses?.daily,
            weekly: giftLimits?.roses?.weekly,
            monthly: giftLimits?.roses?.monthly,
          },
          bouquets: {
            daily: giftLimits?.bouquets?.daily,
            weekly: giftLimits?.bouquets?.weekly,
            monthly: giftLimits?.bouquets?.monthly,
          },
        },
        features: features && {
          advancedFilters: features?.advancedFilters,
          globalLocation: features?.globalLocation,
          unlimitedLikes: features?.unlimitedLikes,
          superSwipes: {
            enabled: features?.superSwipes?.enabled,
            allowance: features?.superSwipes?.allowance,
          },
          profileBoosts: {
            enabled: features?.profileBoosts?.enabled,
            frequency: features?.profileBoosts?.frequency,
          },
        },
        isActive,
        isFeatured,
      },
      { new: true, runValidators: true }
    );

    if (!subscriptionPlan) {
      return res.status(404).json({ error: 'Subscription plan not found' });
    }

    res.status(200).json({
      message: 'Subscription plan updated successfully',
      subscriptionPlan,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteSubscriptionPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const subscriptionPlan = await SubscriptionPlan.findByIdAndDelete(id);
    if (!subscriptionPlan) {
      return res.status(404).json({ error: 'Subscription plan not found' });
    }
    res.status(200).json({ message: 'Subscription plan deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getPublicSubscriptionPlans = async (req, res) => {
  try {
    const subscriptionPlans = await SubscriptionPlan.find({ isActive: true });
    res.status(200).json({
      success: true,
      count: subscriptionPlans.length,
      plans: subscriptionPlans.map((plan) => ({
        id: plan._id,
        name: plan.name,
        description: plan.description,
        price: plan.price,
        currency: plan.currency,
        billingCycles: plan.billingCycles,
        duration: plan.duration,
        trialPeriod: plan.trialPeriod,
        features: plan.features,
        giftLimits: plan.giftLimits,
        isFeatured: plan.isFeatured,
        tierLevel: plan.tierLevel,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch subscription plans',
      details:
        process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

export const getPublicSubscriptionPlanById = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await SubscriptionPlan.findOne({
      _id: id,
      isActive: true,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        error: 'Subscription plan not found or not available',
      });
    }

    res.status(200).json({
      success: true,
      plan: {
        id: plan._id,
        name: plan.name,
        description: plan.description,
        price: plan.price,
        currency: plan.currency,
        billingCycles: plan.billingCycles,
        duration: plan.duration,
        trialPeriod: plan.trialPeriod,
        features: plan.features,
        giftLimits: plan.giftLimits,
        isFeatured: plan.isFeatured,
        tierLevel: plan.tierLevel,
      },
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid subscription plan ID',
      });
    }
    res.status(500).json({
      success: false,
      error: 'Failed to fetch subscription plan',
    });
  }
};

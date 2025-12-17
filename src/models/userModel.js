import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    uid: { type: String, required: true, unique: true },
    phone: { type: String, sparse: true },
    email: { type: String, unique: true, sparse: true },
    gender: { type: String, required: true },
    age: { type: Number, required: true },
    dob: { type: Date, required: true },
    personalityType: { type: String },
    covidVaxStatus: { type: String },
    communicationStyle: { type: String },
    loveLangShow: { type: String },
    loveLangReceive: { type: String },
    dietaryPreferences: { type: String },
    socialMediaStatus: { type: String },
    sleepingHabits: { type: String },
    weekendFun: { type: String },
    cannabis: { type: String },
    hardDrugs: { type: String },

    currentLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    location: { type: String, required: true },
    connectionGoal: {
      type: String,
      required: true,
    },

    selectedInterests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PreferenceItem',
        default: [],
      },
    ],
    selectedCauses: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Cause', default: [] },
    ],
    selectedValuesInAPerson: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ValuesInAPerson',
        default: [],
      },
    ],
    selectedLoveQuestions: [
      {
        id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'LoveQuestion',
          required: true,
        },
        title: { type: String, required: true },
        questionImage: { type: String, default: null },
      },
    ],
    selectedPrompts: [
      {
        prompt: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Prompt',
          required: true,
        },
        response: { type: String, required: true },
      },
    ],
    selectedQuestions: [{ customQuestion: { type: String } }],
    selectedPets: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Pets', default: [] },
    ],
    favoriteSports: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Sports', default: [] },
    ],
    selectedConnectionTypes: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'ConnectionType', default: [] },
    ],
    selectedCurrentRelationshipStatuses: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'CurrentRelationshipStatus', default: [] },
    ],
    selectedFamilyPlanningOptions: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'FamilyPlanningOption', default: [] },
    ],
    havingKids: { type: String },
    wantKids: { type: String },
    relationshipStatus: { type: String },
    bio: { type: String },
    aboutMe: { type: String },
    dealMatch: { type: String },
    preferredGender: { type: String, required: true },
    hopingToFind: [{ type: String, required: true }],

    profession: {
      jobTitle: { type: String },
      incomeRange: { type: String },
    },

    religion: { type: String },
    politicalAffliation: { type: String },
    smoking: { type: String },
    drinking: { type: String },

    images: { type: [String], required: true },
    profileImage: { type: String, default: null },
    video: { type: String },
    privateImages: { type: [String], default: [] },
    privateVideo: { type: String },
    verified: { type: Boolean, default: false },
    biometricEnabled: {
        type: Boolean,
        default: false,
      },
      biometricKey: {
        type: String,
        default: null,
      },
    likesGiven: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    likesReceived: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    superlikesGiven: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    superlikesReceived: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    matches: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    swipes: { type: Number, default: 0 },
    category: { type: String, required: true },
    visitCountry: { type: String },
    visitCity: { type: String },
    dateTo: { type: Date },
    dateFrom: { type: Date },
    height: { type: Number },
    education: { type: String },
    language: { type: String },
    fcmToken: { type: String },
    provider: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    showTag: { type: Boolean, default: false },
    refreshToken: { type: String, select: false },
    shortlink: { type: String, unique: true, sparse: true },
    isSubscribed: { type: Boolean, default: false },
    swipeCount: { type: Number, default: 1000 },
    superSwipeCount: { type: Number, default: 500 },
    rewindCount: { type: Number, default: 500 },
    giftCount: { type: Number, default: 500 },
    subscriptionExpiresAt: { type: Date },

    refreshTokenExpires: Date,
  },
  { timestamps: true }
);

userSchema.index({ currentLocation: '2dsphere' });

userSchema.pre('save', function (next) {
  if (!this.profileImage && this.images.length > 0) {
    this.profileImage = this.images[0];
  }
  next();
});

const User = mongoose.model('User', userSchema);
export default User;

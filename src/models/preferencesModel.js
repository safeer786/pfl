import mongoose from 'mongoose';

const preferenceItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String },
});

const causeSchema = new mongoose.Schema({
  name: { type: String, required: true },
});
const petSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String },
});
const sportSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String },
});

const valuesInAPersonSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const loveQuestionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  questionImage: { type: String },
});

const promptSchema = new mongoose.Schema({
  question: { type: String, required: true },
});

const connectionTypeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true, default: 'DATING/LOVE' },
});

const currentRelationshipStatusSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const familyPlanningOptionSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const religionSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const politicsSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const languageSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const communicationStyleSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const dietPreferenceSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const socialMediaHabitSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const sleepPatternSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const covidVaccineSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const myersBriggsTypeSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const typeABPersonalitySchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const fourTemperamentSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const loveLanguageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  subtext: { type: String },
  type: { type: String, enum: ['primary', 'secondary'], required: true },
});

const lifestyleOptionSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const cannabisTypeSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const cannabisPreferenceSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const substanceOptionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['numberOfTypes', 'preference'], required: true },
});

const drinkingHabitSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const smokingHabitSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const exploreInterestSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const hopingToFindOptionSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

const PreferencesSchema = new mongoose.Schema(
  {
    interests: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'PreferenceItem' },
    ],
    causes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Cause' }],
    valuesInAPerson: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'ValuesInAPerson' },
    ],
    loveQuestions: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'LoveQuestion' },
    ],
    prompts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Prompt' }],
    pets: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Pets' }],
    sports: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Sports' }],
     connectionTypes: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'ConnectionType' },
    ],
    currentRelationshipStatuses: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'CurrentRelationshipStatus' },
    ],
    familyPlanningOptions: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'FamilyPlanningOption' },
    ],
    religions: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Religion' },
    ],
    politics: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Politics' },
    ],
    languages: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Language' },
    ],
    communicationStyles: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'CommunicationStyle' },
    ],
    dietPreferences: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'DietPreference' },
    ],
    socialMediaHabits: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'SocialMediaHabit' },
    ],
    sleepPatterns: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'SleepPattern' },
    ],
    covidVaccines: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'CovidVaccine' },
    ],
    myersBriggsTypes: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'MyersBriggsType' },
    ],
    typeABPersonalities: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'TypeABPersonality' },
    ],
    fourTemperaments: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'FourTemperament' },
    ],
    loveLanguages: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'LoveLanguage' },
    ],
    lifestyleOptions: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'LifestyleOption' },
    ],
    cannabisTypes: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'CannabisType' },
    ],
    cannabisPreferences: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'CannabisPreference' },
    ],
    substanceOptions: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'SubstanceOption' },
    ],
    drinkingHabits: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'DrinkingHabit' },
    ],
    smokingHabits: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'SmokingHabit' },
    ],
    exploreInterests: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'ExploreInterest' },
    ],
    hopingToFindOptions: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'HopingToFindOption' },
    ],
  },
  { timestamps: true }
);

const PreferenceItem = mongoose.model('PreferenceItem', preferenceItemSchema);
const Cause = mongoose.model('Cause', causeSchema);
const ValuesInAPerson = mongoose.model(
  'ValuesInAPerson',
  valuesInAPersonSchema
);
const LoveQuestion = mongoose.model('LoveQuestion', loveQuestionSchema);
const Prompt = mongoose.model('Prompt', promptSchema);
const Sports = mongoose.model('Sports', sportSchema);
const Pets = mongoose.model('Pets', petSchema);
const ConnectionType = mongoose.model('ConnectionType', connectionTypeSchema);
const CurrentRelationshipStatus = mongoose.model('CurrentRelationshipStatus', currentRelationshipStatusSchema);
const FamilyPlanningOption = mongoose.model('FamilyPlanningOption', familyPlanningOptionSchema);
const Religion = mongoose.model('Religion', religionSchema);
const Politics = mongoose.model('Politics', politicsSchema);
const Language = mongoose.model('Language', languageSchema);
const CommunicationStyle = mongoose.model('CommunicationStyle', communicationStyleSchema);
const DietPreference = mongoose.model('DietPreference', dietPreferenceSchema);
const SocialMediaHabit = mongoose.model('SocialMediaHabit', socialMediaHabitSchema);
const SleepPattern = mongoose.model('SleepPattern', sleepPatternSchema);
const CovidVaccine = mongoose.model('CovidVaccine', covidVaccineSchema);
const MyersBriggsType = mongoose.model('MyersBriggsType', myersBriggsTypeSchema);
const TypeABPersonality = mongoose.model('TypeABPersonality', typeABPersonalitySchema);
const FourTemperament = mongoose.model('FourTemperament', fourTemperamentSchema);
const LoveLanguage = mongoose.model('LoveLanguage', loveLanguageSchema);
const LifestyleOption = mongoose.model('LifestyleOption', lifestyleOptionSchema);
const CannabisType = mongoose.model('CannabisType', cannabisTypeSchema);
const CannabisPreference = mongoose.model('CannabisPreference', cannabisPreferenceSchema);
const SubstanceOption = mongoose.model('SubstanceOption', substanceOptionSchema);
const DrinkingHabit = mongoose.model('DrinkingHabit', drinkingHabitSchema);
const SmokingHabit = mongoose.model('SmokingHabit', smokingHabitSchema);
const ExploreInterest = mongoose.model('ExploreInterest', exploreInterestSchema);
const HopingToFindOption = mongoose.model('HopingToFindOption', hopingToFindOptionSchema);




const Preferences = mongoose.model('Preferences', PreferencesSchema);

export default {
  PreferenceItem,
  Cause,
  ValuesInAPerson,
  LoveQuestion,
  Prompt,
  Preferences,
  Pets,
  Sports,
  ConnectionType,
  CurrentRelationshipStatus,
  FamilyPlanningOption,
  Religion,
  Politics,
  Language,
  CommunicationStyle,
  DietPreference,
  SocialMediaHabit,
  SleepPattern,
  CovidVaccine,
  MyersBriggsType,
  TypeABPersonality,
  FourTemperament,
  LoveLanguage,
  LifestyleOption,
  CannabisType,
  CannabisPreference,
  SubstanceOption,
  DrinkingHabit,
  SmokingHabit,
  ExploreInterest,
  HopingToFindOption
};

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import models from '../models/preferencesModel.js';

dotenv.config();

const {
  Preferences,
  PreferenceItem,
  Cause,
  ValuesInAPerson,
  LoveQuestion,
  Prompt,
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
} = models;

const BASE_URL = 'http://13.59.115.18/uploads/';
// const BASE_URL = 'https://perfectlovedating.com/uploads/';
// const BASE_URL = 'http://localhost:5000/uploads/';
const interestsData = [
  { name: 'Technology', image: `${BASE_URL}Interests/tech.png` },
  { name: 'Cats', image: `${BASE_URL}Interests/cat.png` },
  { name: 'Wine', image: `${BASE_URL}Interests/wine.png` },
  { name: 'Dancing', image: `${BASE_URL}Interests/dance.png` },
  { name: 'Tennis', image: `${BASE_URL}Interests/tennis.png` },
  { name: 'Horror', image: `${BASE_URL}Interests/horror.png` },
  { name: 'LGBTQ+ Rights', image: `${BASE_URL}Interests/lgbtq.png` },
  { name: 'Vegetarian', image: `${BASE_URL}Interests/vegetarian.png` },
  { name: 'Festivals', image: `${BASE_URL}Interests/festivals.png` },
  { name: 'Camping', image: `${BASE_URL}Interests/camping.png` },
  { name: 'R&B', image: `${BASE_URL}Interests/r&b.png` },
  { name: 'Skiing', image: `${BASE_URL}Interests/skiing.png` },
  { name: 'Yoga', image: `${BASE_URL}Interests/yoga.png` },
  { name: 'Baking', image: `${BASE_URL}Interests/baking.png` },
  { name: 'Gardening', image: `${BASE_URL}Interests/gardening.png` },
  { name: 'Foodie', image: `${BASE_URL}Interests/foodie.png` },
  { name: 'Hiking Trips', image: `${BASE_URL}Interests/hiking.png` },
  { name: 'Exploring New Cities', image: `${BASE_URL}Interests/explore.png` },
  { name: 'Coffee', image: `${BASE_URL}Interests/coffee.png` },
  { name: 'Gigs', image: `${BASE_URL}Interests/gigs.png` },
  { name: 'Crafts', image: `${BASE_URL}Interests/crafts.png` },
  { name: 'Dogs', image: `${BASE_URL}Interests/dogs.png` },
  { name: 'Feminism', image: `${BASE_URL}Interests/feminism.png` },
  { name: 'Writing', image: `${BASE_URL}Interests/writing.png` },
  { name: 'Comedy', image: `${BASE_URL}Interests/comedy.png` },
  { name: 'Museum & Galleries', image: `${BASE_URL}Interests/museums.png` },
  { name: 'Toy Story', image: `${BASE_URL}Interests/toy-story.png` },
  { name: 'Romance', image: `${BASE_URL}Interests/romance.png` },
  { name: 'Titanic', image: `${BASE_URL}Interests/titanic.png` },
  { name: 'Fiction', image: `${BASE_URL}Interests/fiction.png` },
  { name: 'Science', image: `${BASE_URL}Interests/science.png` },
  { name: 'Basketball', image: `${BASE_URL}Interests/basketball.png` },
  { name: 'Running', image: `${BASE_URL}Interests/running.png` },
  { name: 'Cartoon', image: `${BASE_URL}Interests/cartoon.png` },
  { name: 'Biographies', image: `${BASE_URL}Interests/biographies.png` },
  { name: 'Boxing', image: `${BASE_URL}Interests/boxing.png` },
  {
    name: 'Nigerian Dishes',
    image: `${BASE_URL}Interests/nigerian-dishes.png`,
  },
  {
    name: 'Michael Jackson',
    image: `${BASE_URL}Interests/michael-jackson.png`,
  },
  { name: 'Swimming', image: `${BASE_URL}Interests/swimming.png` },
  { name: 'Cycling', image: `${BASE_URL}Interests/cycling.png` },
  { name: 'Muscle', image: `${BASE_URL}Interests/muscle.png` },
  { name: 'Surfing', image: `${BASE_URL}Interests/surfing.png` },
  { name: 'Japanese', image: `${BASE_URL}Interests/japanese.png` },
  { name: 'Sea Food', image: `${BASE_URL}Interests/seafood.png` },
  { name: 'Pizzeria', image: `${BASE_URL}Interests/pizzeria.png` },
  { name: 'Mexican', image: `${BASE_URL}Interests/mexican.png` },
  { name: 'Indian', image: `${BASE_URL}Interests/indian.png` },
  { name: 'Sushi', image: `${BASE_URL}Interests/sushi.png` },
  { name: 'Korean', image: `${BASE_URL}Interests/korean.png` },
  { name: 'Asian', image: `${BASE_URL}Interests/asian.png` },
  { name: 'Italian', image: `${BASE_URL}Interests/italian.png` },
  { name: 'Steakhouse', image: `${BASE_URL}Interests/steakhouse.png` },
  { name: 'Sociable', image: `${BASE_URL}Interests/sociable.png` },
  { name: 'American', image: `${BASE_URL}Interests/american.png` },
  { name: 'Moody', image: `${BASE_URL}Interests/moody.png` },
  { name: 'Frank', image: `${BASE_URL}Interests/frank.png` },
  { name: 'Ai', image: `${BASE_URL}Interests/ai.png` },
  { name: 'Video Games', image: `${BASE_URL}Interests/video-games.png` },
  { name: 'Xbox', image: `${BASE_URL}Interests/xbox.png` },
  { name: 'Breathwork', image: `${BASE_URL}Interests/breathwork.png` },
  { name: 'Jollof Rice', image: `${BASE_URL}Interests/jollof-rice.png` },
  { name: 'Pepper Soup', image: `${BASE_URL}Interests/pepper-soup.png` },
];
const religionsData = [
  { name: 'Agnostic' },
  { name: 'Atheist' },
  { name: 'Buddhist' },
  { name: 'Catholic' },
  { name: 'Christian' },
  { name: 'Hindu' },
  { name: 'Jain' },
  { name: 'Jewish' },
  { name: 'Mormon' },
  { name: 'Latter-day Saint' },
  { name: 'Muslim' },
  { name: 'Zoroastrian' },
  { name: 'Sikh' },
  { name: 'Spiritual' },
  { name: 'Other' },
];
const hopingToFindOptionsData = [
  { name: 'Long-term Relationship' },
  { name: 'Marriage' },
  { name: 'Life Partner' },
  { name: 'A fun date' },
  { name: 'Casual Dating' },
  { name: 'Intimacy, without commitment' }
];
const politicsData = [
  { name: 'Liberal' },
  { name: 'Apolitical' },
  { name: 'Independent' },
  { name: 'Moderate' },
  { name: 'Conservative' },
];

const languagesData = [
  { name: 'English' },
  { name: 'Spanish' },
  { name: 'French' },
  { name: 'German' },
  { name: 'Italian' },
  { name: 'Portuguese' },
  { name: 'Dutch' },
  { name: 'Russian' },
  { name: 'Chinese' },
  { name: 'Japanese' },
  { name: 'Korean' },
  { name: 'Hindi' },
  { name: 'Bengali' },
  { name: 'Urdu' },
  { name: 'Turkish' },
  { name: 'Arabic' },
  { name: 'Hebrew' },
  { name: 'Greek' },
  { name: 'Polish' },
  { name: 'Swedish' },
  { name: 'Danish' },
  { name: 'Finnish' },
  { name: 'Norwegian' },
  { name: 'Czech' },
  { name: 'Hungarian' },
  { name: 'Thai' },
  { name: 'Vietnamese' },
  { name: 'Indonesian' },
  { name: 'Malay' },
  { name: 'Tagalog' },
  { name: 'Persian (Farsi)' },
  { name: 'Romanian' },
  { name: 'Ukrainian' },
  { name: 'Serbian' },
  { name: 'Croatian' },
  { name: 'Slovak' },
  { name: 'Bulgarian' },
  { name: 'Afrikaans' },
  { name: 'Swahili' },
  { name: 'Tamil' },
  { name: 'Telugu' },
  { name: 'Marathi' },
  { name: 'Gujarati' },
  { name: 'Punjabi' },
  { name: 'Malayalam' },
  { name: 'Sinhala' },
  { name: 'Burmese' },
  { name: 'Khmer' },
  { name: 'Lao' },
  { name: 'Mongolian' },
];

const communicationStylesData = [
  { name: 'Big time texter' },
  { name: 'Audio Calls' },
  { name: 'Video Calls' },
  { name: 'Voice Notes' },
  { name: 'Bad texter' },
  { name: 'best to talk in person' },
];

const dietPreferencesData = [
  { name: 'Vegan' },
  { name: 'Vegetarian' },
  { name: 'Pescatarian' },
  { name: 'Kosher' },
  { name: 'Halal' },
  { name: 'Carnivore' },
  { name: 'Omnivore' },
  { name: '100% Organic' },
  { name: 'home-made' },
  { name: 'Conventional' },
  { name: 'fast-food' },
  { name: 'healthy dine-out' },
];

const socialMediaHabitsData = [
  { name: 'Influencer level' },
  { name: 'Socially active' },
  { name: 'Totally Off the grid' },
  { name: 'Passive scroller' },
  { name: 'Active Scroller but Passive Poster' },
  { name: 'Passive Poster' },
  { name: 'Active Scroller' },
  { name: 'Active Poster but Passive Scroller' },
  { name: 'Active Poster' },
  { name: 'Totally Off the Grid' },
  { name: 'Active account(s) but neither a poster nor a scroller' },
];

const sleepPatternsData = [
  { name: 'Early bird' },
  { name: 'Night owl' },
  { name: 'On a spectrum' },
  { name: 'Insomniac' },
  { name: 'long sleeper' },
  { name: 'Short sleeper' },
  { name: 'sometimes long & sometime short' },
];

const covidVaccinesData = [
  { name: 'Fully Vaccinated' },
  { name: 'Unvaccinated' },
  { name: 'Partially Vaxed' },
  { name: "I'd rather not say" },
];

const myersBriggsTypesData = [
  { name: 'ENTP' },
  { name: 'INTJ' },
  { name: 'INTP' },
  { name: 'ENTJ' },
  { name: 'INFJ' },
  { name: 'INFP' },
  { name: 'ENFJ' },
  { name: 'ENFP' },
  { name: 'ISTJ' },
  { name: 'ISFJ' },
  { name: 'ESTJ' },
  { name: 'ESFJ' },
  { name: 'ISTP' },
  { name: 'ISFP' },
  { name: 'ESTP' },
  { name: 'ESFP' },
];

const typeABPersonalitiesData = [
  { name: 'Type A' },
  { name: 'Type B' },
];

const fourTemperamentsData = [
  { name: 'Choleric' },
  { name: 'Melancholic' },
  { name: 'Phlegmatic' },
  { name: 'Sanguine' },
];

const loveLanguagesData = [
  { name: 'Kind service gestures', subtext: '(Primary LL)', type: 'primary' },
  { name: 'Tangible & intangible Gifts', subtext: '(Primary LL)', type: 'primary' },
  { name: 'Soft physical touch', subtext: '(Primary LL)', type: 'primary' },
  { name: 'Affirming compliments', subtext: '(Primary LL)', type: 'primary' },
  { name: 'Quality time together', subtext: '(Primary LL)', type: 'primary' },
  { name: 'Kind service gestures', subtext: '(Secondary LL)', type: 'secondary' },
  { name: 'Tangible & intangible Gifts', subtext: '(Secondary LL)', type: 'secondary' },
  { name: 'Soft physical touch', subtext: '(Secondary LL)', type: 'secondary' },
  { name: 'Affirming compliments', subtext: '(Secondary LL)', type: 'secondary' },
  { name: 'Quality time together', subtext: '(Secondary LL)', type: 'secondary' },
];

const lifestyleOptionsData = [
  { name: 'Party Most weekend' },
  { name: 'Party Occasionally' },
  { name: 'Rest at home & Recharge Most Weekends' },
  { name: 'Hangout Most Weekend' },
  { name: 'Weekend Getaway Some weekends' },
  { name: 'Hangout some weekends' },
  { name: 'Outdoorsy activities Most weekends' },
  { name: 'Outdoorsy activities Some weekends' },
  { name: 'Netflix Binging Some Weekends' },
  { name: 'play with friends once-in-a-while' },
  { name: 'play with friends most weekends' },
  { name: 'Bar/club hopping' },
];

const cannabisTypesData = [
  { name: 'Medical Prescription' },
  { name: 'Recreational' },
];

const cannabisPreferencesData = [
  { name: 'Socially' },
  { name: 'Occasionally' },
  { name: 'Never' },
  { name: 'Interested in Experimenting' },
  { name: 'Zero Interest in Experimenting' },
  { name: 'I Decline to Say' },
];

const substanceOptionsData = [
  { name: '1 Type', type: 'numberOfTypes' },
  { name: '2 different types', type: 'numberOfTypes' },
  { name: '3 different types', type: 'numberOfTypes' },
  { name: '4 or more different types', type: 'numberOfTypes' },
  { name: 'Socially', type: 'preference' },
  { name: 'Occasionally', type: 'preference' },
  { name: 'Never', type: 'preference' },
  { name: 'Interested in Experimenting', type: 'preference' },
  { name: 'Zero Interest in Experimenting', type: 'preference' },
  { name: 'I Decline to Say', type: 'preference' },
];

const drinkingHabitsData = [
  { name: 'Yes, I drink' },
  { name: 'I drink sometimes' },
  { name: 'I rarely drink' },
  { name: "No, I don't drink" },
];

const smokingHabitsData = [
  { name: 'Yes, I smoke' },
  { name: "No, I don't smoke" },
  { name: "I'm trying to quit" },
  { name: 'I smoke sometimes' },
];

const exploreInterestsData = [
  { name: 'Life partner Seekers' },
  { name: 'Double Daters Vault' },
  { name: 'Coffee First Daters' },
  { name: 'Dinner First Daters' },
  { name: 'Thrill Seekers' },
  { name: 'Food Lovers' },
  { name: 'Nature Lovers' },
  { name: 'Gamers' },
  { name: 'Animal Parents' },
  { name: 'Free for a Date Tonight' },
  { name: 'Mutually Beneficial Fun' },
  { name: 'Without Commitment' },
  { name: "Serious Daters' Zone" },
  { name: 'New Friends Zone' },
  { name: 'Monogamous Relationship Seekers' },
  { name: 'Ethnic Non-Monogamous Corner' },
  { name: 'Photo Verified' },
  { name: 'Want Kids' },
  { name: 'Child-free' },
  { name: 'Creative Artists' },
  { name: 'Travel Lovers' },
  { name: 'Sporty Folks' },
  { name: 'Beach Lovers' },
  { name: 'Music Enthusiasts' },
  { name: 'Binge Watchers' },
  { name: 'Self-care lovers & Indulgers' },
];


const connectionTypesData = [
  // DATING/LOVE Category
  { name: 'Long-term, Monogamous, Romantic Relationship – open to Marriage Commitments.', category: 'DATING/LOVE' },
  { name: 'Long-term, Monogamous, Romantic Relationship - without Marriage Commitments.', category: 'DATING/LOVE' },
  { name: 'Long-term, Monogamous, Romantic Relationship but open to short-term…', category: 'DATING/LOVE' },
  { name: 'Short-term, Monogamous, Romantic Relationship', category: 'DATING/LOVE' },
  { name: 'Short-term, Monogamous Romantic Relationship but open to Long-term…', category: 'DATING/LOVE' },
  { name: 'Short-term, Monogamous, Romantic Relationship - without Marriage Commitments.', category: 'DATING/LOVE' },
  { name: 'Exclusive, Committed, Blissful Marriage', category: 'DATING/LOVE' },
  { name: 'Marriage with Separate-Lives Open Relationship', category: 'DATING/LOVE' },
  { name: 'Marriage with Joint Exploratory Open Relationship', category: 'DATING/LOVE' },
  { name: 'Exclusive Committed Life-Partnership – without Marriage Commitments.', category: 'DATING/LOVE' },
  { name: 'Exclusive Committed Life-Partnership – open to Marriage Commitments.', category: 'DATING/LOVE' },
  { name: 'Open Relationship with Mutual Benefits', category: 'DATING/LOVE' },
  { name: 'Open Relationship with No Expectations', category: 'DATING/LOVE' },
  { name: 'Mutually Beneficial Arrangements (Discreet, Intimate, Financially Rewarding Relationship)', category: 'DATING/LOVE' },
  { name: 'Fun Dates Only - No Expectations', category: 'DATING/LOVE' },
  { name: 'Casual Dates Only - No Expectations', category: 'DATING/LOVE' },
  { name: 'Casual but Fun Dates - Freestyle', category: 'DATING/LOVE' },
  
  // BFF Category
  { name: 'New Friends', category: 'BFF' },
  { name: 'Best Friends Forever', category: 'BFF' },
  { name: 'Life-Long Friendships', category: 'BFF' },
  { name: 'Male Bestie Only', category: 'BFF' },
  { name: 'Female Bestie only', category: 'BFF' },
  { name: 'Long-term Platonic Relationship', category: 'BFF' },
  { name: 'Short-term Platonic Relationship', category: 'BFF' },
  { name: 'Other Gender Besties', category: 'BFF' },
  { name: 'Any Gender Besties', category: 'BFF' },
  { name: 'Perfect Clique of Friends', category: 'BFF' },
  
  // TRAVEL BUDDY Category
  { name: 'Frequent Travel Companion', category: 'TRAVEL BUDDY' },
  { name: 'One-time Travel Companion', category: 'TRAVEL BUDDY' },
  { name: 'Quarterly Travel Companion', category: 'TRAVEL BUDDY' },
  { name: 'Bi-annual Travel Companion', category: 'TRAVEL BUDDY' },
  { name: 'Once-Per-Year Travel Companion', category: 'TRAVEL BUDDY' },
  { name: 'As-Needed Travel Companion', category: 'TRAVEL BUDDY' },
  { name: '50/50 Cost-Sharing Travel Buddy', category: 'TRAVEL BUDDY' },
  { name: 'Discreet Travel Partner', category: 'TRAVEL BUDDY' },
  { name: 'Mutually Beneficial Travel Buddy', category: 'TRAVEL BUDDY' },
  { name: 'Perfect Group Travelers', category: 'TRAVEL BUDDY' },
];

const currentRelationshipStatusData = [
  { name: 'Single Never Been Married but open to it.' },
  { name: 'Divorced and ready for a new Romantic Relationship.' },
  { name: 'Separated but ready for a new Romantic Relationship.' },
  { name: 'Separated but ready for Platonic Relationship only.' },
  { name: 'In a Marital Open Relationship.' },
  { name: 'In a non-Marital Open Relationship.' },
  { name: 'In an Exclusive Relationship but I\'m on my way out of it.' },
  { name: 'In a non-Marital Serious Relation but checking out what else is out there.' },
  { name: 'Single and Searching but NOT Ready for a Serious Long-term Relationship' },
  { name: 'Single, Searching, Available and Ready for a Serious Long-term Romantic Relationship' },
  { name: 'Single but available for Platonic Relationship only.' },
];

const familyPlanningOptionsData = [
  { name: 'I want kids and I am ready to start a family now' },
  { name: 'I want kids but in a few years' },
  { name: 'I want kids but I\'m unable to procreate them' },
  { name: 'I want kids, unable to procreate them but open to other pro-life options' },
  { name: 'I want kids, unable to procreate them, not open to other pro-life options but yours are welcomed' },
  { name: 'I have no kids but open to them' },
  { name: 'I have no kids and I don\'t want to have them' },
  { name: 'I have no kids, not open to them but yours are welcomed' },
  { name: 'I have no kids, open to them and yours are welcomed' },
  { name: 'I have no kids, unable to procreate them but unperturbed about it' },
  { name: 'I have kids so I don\'t want more' },
  { name: 'I have kids, they\'re home 50% of the time so I don\'t want more' },
  { name: 'I have kids, they\'re home 100% of the time so I don\'t want more' },
  { name: 'I have kids, they\'re NOT home so I want more' },
  { name: 'I have kids, they\'re NOT home but yours are welcome' },
  { name: 'I have kids, they\'re NOT home and I don\'t want more but yours are welcome' },
  { name: 'I have kids and I surely want more' },
  { name: 'I have kids, they\'re home 50% of the time and I want more' },
  { name: 'I have kids, they\'re home 100% of the time and I want more' },
  { name: 'I have kids but open to more' },
  { name: 'I have kids, they\'re home 50% of the time and I\'m open to more' },
  { name: 'I have kids, they\'re home 100% of the time and I\'m open to more' },
  { name: 'I have kids, open to more and yours are welcome' },
  { name: 'I have kids, they\'re home 50% of the time, I\'m open to more and yours are welcome' },
  { name: 'I have kids, they\'re home 100% of the time, I\'m open to more and yours are welcome' },
  { name: 'I have kids, not open to more but yours are welcomed' },
  { name: 'Unsure for now but may consider it down the line' },
  { name: 'Undecided at the moment' },
  { name: 'Nothing Is wrong with my reproductive system, I just don\'t want kids in this lifetime.' },
];

const causesData = [
  { name: 'Climate Change' },
  { name: 'Animal Welfare' },
  { name: 'Human Rights' },
  { name: 'Black Lives Matter' },
  { name: 'Feminism' },
  { name: 'Environmentalism' },
  { name: 'Trans Rights' },
  { name: 'LGBTQ+ Rights' },
  { name: 'Disability Rights' },
  { name: 'Reproductive Rights' },
  { name: 'Immigrant Rights' },
  { name: 'Indigenous Rights' },
  { name: 'Voter Rights' },
  { name: 'Neurodiversity' },
  { name: 'End Religious Hate' },
  { name: 'Stop Asian Hate' },
  { name: 'Volunteering' },
  { name: 'Interracial Love 💕' },
  { name: 'Intercultural Romance 💘' },
  { name: 'Multi-lingual Friendships' },
  { name: 'Global Connections' },
  { name: 'Global Health & Healing' },
  { name: 'Mental Health Awareness' },
  { name: 'Stop Immigrants Hate' },
  { name: 'Stop Gun Violence' },
  { name: 'Stop Pedophilia & Ephebophilia' },
  { name: 'Stop Hating Nigerians' },
  { name: 'Stop Human Trafficking' },
  { name: 'Stop Voters’ Suppression' },
  { name: 'Stop African Hate' },
  { name: 'Stop Latinos Hate' },
  { name: 'Stop Illegal Deportations' },
  { name: 'Veterans Rights' },
  { name: 'Restore Veterans Benefits' },
  { name: 'Restore Social Security Benefits for Retirees & the Elderly' },
  { name: 'Workers’ Rights' },
  { name: 'Stop Disunity' },
  { name: 'Stop All Forms of Hatred & Wickedness' },
  { name: 'Repent & Accept Yeshua' },
  { name: 'Stop Human Rights’ Violations' },
  { name: 'Stop All Forms of Minority Discriminations' },
  { name: 'Stop Incessant Mass-Shootings' },
  { name: 'Love Your Neighbor as Yourself' },
  { name: 'ONLY Love Can Save the World' },
];


const valuesInAPersonData = [
  { name: 'Honesty' },
  { name: 'Kindness' },
  { name: 'Ambition' },
  { name: 'Confidence' },
  { name: 'Empathy' },
  { name: 'Generosity' },
  { name: 'Humor' },
  { name: 'Openness' },
  { name: 'Optimism' },
  { name: 'Playfulness' },
  { name: 'Sassiness' },
  { name: 'Leadership' },
  { name: 'Curiosity' },
  { name: 'Gratitude' },
  { name: 'Humility' },
  { name: 'Loyalty' },
  { name: 'Sarcasm' },
  { name: 'Emotional Intelligence' },
  { name: 'Respect' },
];

const loveQuestionsData = [
  { title: 'What\'s your favorite color?' },
  { title: 'What are your Love Languages?' },
  { title: 'Have you read the book, \'5 Love Languages\' by Gary Chapman?' },
  {
    title:
      'What are the qualities you\'re looking for in your ideal life partner/spouse?',
  },
  { title: 'Describe the ideal first date you\'d love to experience?' },
  { title: 'List your red flags and green flags in your ideal match?' },
  { title: 'What TV show did you binge on either as a kid or a teenager?' },
  {
    title:
      'What TV show are you currently watching or finished watching recently?',
  },
  {
    title:
      'What\'s one old school song you never get tired of listening to or singing?',
  },
  {
    title:
      'Of all the celebrities across the globe, who would you love to have as a surprise guest/performer at your wedding?',
  },
  {
    title:
      'Name 1 dream luxury vacation destination you\'d like to enjoy your honeymoon at.',
  },
  {
    title:
      'In a fine dining restaurant, what do you typically order? Steak, seafood, vegan or vegetarian?',
  },
  {
    title:
      'List 3 bucket-list vacation destinations you\'d like to visit in the next 12-24 months.',
  },
  { title: 'What proves that you\'re serious about the search for true love?' },
  {
    title:
      'Do you like karaoke? If yes, what\'s the title of your favorite all-time karaoke song you can perform with confidence?',
  },
  {
    title:
      'What\'s the most glorious memorable experience that made you very happy?',
  },
  {
    title:
      'Do you like watching series? If yes, how many episodes do you typically watch in a day? And how many can you binge with me in one sitting?',
  },
  { title: 'Do you like cuddling with your partner?' },
  { title: 'Are you a hugger?' },
  { title: 'What\'s your biggest dream in life?' },
  { title: 'What life goals are you currently working on?' },
  {
    title: 'Outline 2 things about you that are not currently on your profile.',
  },
  { title: 'Do you eat fast foods or dine-in at fast food restaurants?' },
  {
    title:
      'Do you like homemade meals? If yes, do you cook or know how to cook? If yes, list what you cooked last and when?',
  },
  { title: 'What makes your weekend fun-filled when spent alone?' },
  {
    title:
      'Are you into fun trips? If yes, where & when do you plan to travel next?',
  },
  {
    title:
      'Do you consider yourself an introvert, extrovert or in between both?',
  },
  {
    title:
      'What activities make a perfect weekend getaway with your ideal partner?',
  },
  { title: 'For a 3rd date, do you like date night in or date night out?' },
  {
    title:
      'At what stage of dating for a romantic/serious relationship do you consider intimacy appropriate?',
  },
  {
    title:
      'What\'s the best personal development book you ever read/listened to, and why would you recommend it to anyone you love?',
  },
  { title: 'What do you plan to accomplish within the next 12 months?' },
  {
    title:
      'What\'s the most impactful life-changing advice you\'ve ever received from anyone?',
  },
  {
    title:
      'Looking at my picture above, tell me what comes to your mind, in 2 words?',
  },
];

const promptsData = [
  { question: 'Please, swipe left if:' },
  { question: 'Please, swipe right if:' },
  { question: 'I do the following to unplug and unwind:' },
  { question: 'Swipe right if you\'re into:' },
  {
    question: 'What proves that you\'re serious about the search for true love?',
  },
  { question: 'My 2 real life super-powers are:' },
  { question: 'If you give me a chance to cook dinner for you, it\'ll be:' },
  { question: 'One lie first and 2 truths last:' },
  { question: 'I was –-- years old when I fell in love for the first time:' },
  { question: 'Catch me up at---- after work:' },
  { question: 'As my partner, what you can do to be my source of peace is:' },
  { question: 'My nickname in high school and/or college was:' },
  { question: 'I am really very good at:' },
  { question: 'Pros & cons of dating me are:' },
  { question: 'Believe in boundaries? My non-negotiable boundaries are:' },
  { question: 'I get really, really excited about:' },
  { question: 'Great first date idea is:' },
  { question: 'Great 2nd date idea is:' },
  { question: 'What dating me is like in 1-2 sentences:' },
  { question: 'I\'m proud of myself for:' },
  { question: 'My favorite quality in my ideal date is:' },
  {
    question:
      'On our first date, I\'ll figure out if we vibe and can get along well, if:',
  },
  { question: 'How I stay connected and energized:' },
  { question: 'My health obsessions include:' },
  { question: 'Here\'s my morning routine:' },
  { question: 'I switch from bad to good mood by:' },
  { question: 'My #1 life dream is to:' },
  { question: 'I\'m happiest version of myself when:' },
  { question: 'Sometimes I crave:' },
  { question: 'My simple pleasures include:' },
  { question: 'The quality I value most in a person is:' },
  { question: 'I probably shouldn\'t admit this, but people say that:' },
  { question: 'Looking for me after work? Find me at:' },
  { question: 'Here are my personal hells:' },
  { question: 'My personal heaven/bliss is:' },
  { question: 'I agree when people say that I am:' },
  { question: 'My perfect Saturday goes like this:' },
  { question: 'My all-time best comedy shows are:' },
  { question: 'My Love Languages are:' },
  {
    question:
      'When my phone\'s battery dies before my day ends with no access to charger, I:',
  },
  { question: 'Describe your ideal weekend.' },
  { question: 'What is one goal you\'re currently working on?' },
];

const sportsData = [
  { name: 'Tennis', image: `${BASE_URL}sports/tennis.png` },
  { name: 'Soccer', image: `${BASE_URL}sports/soccer.png` },
  { name: 'Cricket', image: `${BASE_URL}sports/cricket.png` },
  { name: 'Baseball', image: `${BASE_URL}sports/baseball.png` },
  { name: 'Field Hockey', image: `${BASE_URL}sports/hockey.png` },
  { name: 'Handball', image: `${BASE_URL}sports/handball.png` },
  {
    name: 'American Football',
    image: `${BASE_URL}sports/american-football.png`,
  },
  { name: 'Basketball', image: `${BASE_URL}sports/basketball.png` },
  { name: 'Volleyball', image: `${BASE_URL}sports/volleyball.png` },
  { name: 'Table Tennis', image: `${BASE_URL}sports/table-tennis.png` },
  { name: 'Golf', image: `${BASE_URL}sports/golf.png` },
  { name: 'Rugby', image: `${BASE_URL}sports/rugby.png` },
  { name: 'Badminton', image: `${BASE_URL}sports/badminton.png` },
  { name: 'Boxing', image: `${BASE_URL}sports/boxing.png` },
  { name: 'Ice Hockey', image: `${BASE_URL}sports/ice-hockey.png` },
  { name: 'Motorsport', image: `${BASE_URL}sports/motorsport.png` },
  { name: 'Athletics', image: `${BASE_URL}sports/athletics.png` },
  { name: 'MMA', image: `${BASE_URL}sports/mma.png` },
  { name: 'Cycling', image: `${BASE_URL}sports/cycling.png` },
  { name: 'Wrestling', image: `${BASE_URL}sports/wrestling.png` },
  { name: 'Gymnastics', image: `${BASE_URL}sports/gymnastics.png` },
  { name: 'Surfing', image: `${BASE_URL}sports/surfing.png` },
  { name: 'Esports', image: `${BASE_URL}sports/esports.png` },
  { name: 'Snooker/Billiards', image: `${BASE_URL}sports/snooker.png` },
  { name: 'Skiing & Snowboarding', image: `${BASE_URL}sports/skiing.png` },
  { name: 'Horse Racing', image: `${BASE_URL}sports/horse-racing.png` },
  { name: 'Skateboarding', image: `${BASE_URL}sports/skateboarding.png` },
  { name: 'Lacrosse', image: `${BASE_URL}sports/lacrosse.png` },
  { name: 'Martial Arts', image: `${BASE_URL}sports/martial-arts.png` },
  { name: 'Softball', image: `${BASE_URL}sports/softball.png` },
  { name: 'Track & Field', image: `${BASE_URL}sports/track-field.png` },
];

const petsData = [
  { name: 'Dogs', image: `${BASE_URL}pets/dogs.png` },
  { name: 'Cats', image: `${BASE_URL}pets/cats.png` },
  { name: 'Birds', image: `${BASE_URL}pets/birds.png` },
  { name: 'Hamster', image: `${BASE_URL}pets/hamster.png` },
  { name: 'Fish', image: `${BASE_URL}pets/fish.png` },
  { name: 'Rabbit', image: `${BASE_URL}pets/rabbit.png` },
  { name: 'Ferrets', image: `${BASE_URL}pets/ferrets.png` },
  {
    name: 'Exotic Birds (Parrots, Macaws)',
    image: `${BASE_URL}pets/exoticbirds.png`,
  },
  { name: 'Hermit Crabs', image: `${BASE_URL}pets/hermitcrabs.png` },
  {
    name: 'Tropical Fish (Saltwater)',
    image: `${BASE_URL}pets/tropicalfish.png`,
  },
  { name: 'Horses', image: `${BASE_URL}pets/horses.png` },
  { name: 'Turtles & Tortoises', image: `${BASE_URL}pets/turtles.png` },
  { name: 'Mini Pigs / Teacup Pigs', image: `${BASE_URL}pets/minipigs.png` },
  { name: 'Chickens', image: `${BASE_URL}pets/chickens.png` },
  { name: 'Snakes', image: `${BASE_URL}pets/snakes.png` },
  {
    name: 'Insects (Ant farms, Beetles)',
    image: `${BASE_URL}pets/insects.png`,
  },
  { name: 'Frogs / Amphibians', image: `${BASE_URL}pets/frogs.png` },
  { name: 'Monkeys', image: `${BASE_URL}pets/monkeys.png` },
  { name: 'Axolotls', image: `${BASE_URL}pets/axolotls.png` },
  { name: 'Pigeons / Doves', image: `${BASE_URL}pets/pigeons.png` },
  { name: 'Goats', image: `${BASE_URL}pets/goats.png` },
  { name: 'Sugar Gliders', image: `${BASE_URL}pets/sugargliders.png` },
];

const seedDatabase = async () => {
  console.log('ENV MONGO_URI: ', process.env.MONGO_URI);
  try {
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true });
    console.log('🔥 MongoDB connected');

    await PreferenceItem.deleteMany();
    await Cause.deleteMany();
    await ValuesInAPerson.deleteMany();
    await LoveQuestion.deleteMany();
    await Prompt.deleteMany();
    await Preferences.deleteMany();
    await Pets.deleteMany();
    await Sports.deleteMany();
    await ConnectionType.deleteMany();
    await CurrentRelationshipStatus.deleteMany();
    await FamilyPlanningOption.deleteMany();
    await Religion.deleteMany();
    await Politics.deleteMany();
    await Language.deleteMany();
    await CommunicationStyle.deleteMany();
    await DietPreference.deleteMany();
    await SocialMediaHabit.deleteMany();
    await SleepPattern.deleteMany();
    await CovidVaccine.deleteMany();
    await MyersBriggsType.deleteMany();
    await TypeABPersonality.deleteMany();
    await FourTemperament.deleteMany();
    await LoveLanguage.deleteMany();
    await LifestyleOption.deleteMany();
    await CannabisType.deleteMany();
    await CannabisPreference.deleteMany();
    await SubstanceOption.deleteMany();
    await DrinkingHabit.deleteMany();
    await SmokingHabit.deleteMany();
    await ExploreInterest.deleteMany();
    console.log('🗑️ Existing data deleted');

    const interests = await PreferenceItem.insertMany(interestsData);
    const causes = await Cause.insertMany(causesData);
    const values = await ValuesInAPerson.insertMany(valuesInAPersonData);
    const loveQuestions = await LoveQuestion.insertMany(loveQuestionsData);
    const prompts = await Prompt.insertMany(promptsData);
    const sports = await Sports.insertMany(sportsData);
    const pets = await Pets.insertMany(petsData);
    const connectionTypes = await ConnectionType.insertMany(connectionTypesData);
    const currentRelationshipStatuses = await CurrentRelationshipStatus.insertMany(currentRelationshipStatusData);
    const familyPlanningOptions = await FamilyPlanningOption.insertMany(familyPlanningOptionsData);
    const religions = await Religion.insertMany(religionsData);
    const politics = await Politics.insertMany(politicsData);
    const languages = await Language.insertMany(languagesData);
    const communicationStyles = await CommunicationStyle.insertMany(communicationStylesData);
    const dietPreferences = await DietPreference.insertMany(dietPreferencesData);
    const socialMediaHabits = await SocialMediaHabit.insertMany(socialMediaHabitsData);
    const sleepPatterns = await SleepPattern.insertMany(sleepPatternsData);
    const covidVaccines = await CovidVaccine.insertMany(covidVaccinesData);
    const myersBriggsTypes = await MyersBriggsType.insertMany(myersBriggsTypesData);
    const typeABPersonalities = await TypeABPersonality.insertMany(typeABPersonalitiesData);
    const fourTemperaments = await FourTemperament.insertMany(fourTemperamentsData);
    const loveLanguages = await LoveLanguage.insertMany(loveLanguagesData);
    const lifestyleOptions = await LifestyleOption.insertMany(lifestyleOptionsData);
    const cannabisTypes = await CannabisType.insertMany(cannabisTypesData);
    const cannabisPreferences = await CannabisPreference.insertMany(cannabisPreferencesData);
    const substanceOptions = await SubstanceOption.insertMany(substanceOptionsData);
    const drinkingHabits = await DrinkingHabit.insertMany(drinkingHabitsData);
    const smokingHabits = await SmokingHabit.insertMany(smokingHabitsData);
    const exploreInterests = await ExploreInterest.insertMany(exploreInterestsData);
    const hopingToFindOptions = await HopingToFindOption.insertMany(hopingToFindOptionsData);

    const preferences = new Preferences({
      interests: interests.map((item) => item._id),
      causes: causes.map((item) => item._id),
      valuesInAPerson: values.map((item) => item._id),
      loveQuestions: loveQuestions.map((item) => item._id),
      prompts: prompts.map((item) => item._id),
      sports: sports.map((item) => item._id),
      pets: pets.map((item) => item._id),
      connectionTypes: connectionTypes.map((item) => item._id),
      currentRelationshipStatuses: currentRelationshipStatuses.map((item) => item._id),
      familyPlanningOptions: familyPlanningOptions.map((item) => item._id),
      religions: religions.map((item) => item._id),
      politics: politics.map((item) => item._id),
      languages: languages.map((item) => item._id),
      communicationStyles: communicationStyles.map((item) => item._id),
      dietPreferences: dietPreferences.map((item) => item._id),
      socialMediaHabits: socialMediaHabits.map((item) => item._id),
      sleepPatterns: sleepPatterns.map((item) => item._id),
      covidVaccines: covidVaccines.map((item) => item._id),
      myersBriggsTypes: myersBriggsTypes.map((item) => item._id),
      typeABPersonalities: typeABPersonalities.map((item) => item._id),
      fourTemperaments: fourTemperaments.map((item) => item._id),
      loveLanguages: loveLanguages.map((item) => item._id),
      lifestyleOptions: lifestyleOptions.map((item) => item._id),
      cannabisTypes: cannabisTypes.map((item) => item._id),
      cannabisPreferences: cannabisPreferences.map((item) => item._id),
      substanceOptions: substanceOptions.map((item) => item._id),
      drinkingHabits: drinkingHabits.map((item) => item._id),
      smokingHabits: smokingHabits.map((item) => item._id),
      exploreInterests: exploreInterests.map((item) => item._id),
      hopingToFindOptions: hopingToFindOptions.map((item) => item._id),
    });

    await preferences.save();
    console.log('✅ Database seeded successfully!');

    mongoose.connection.close();
    console.log('🔌 MongoDB connection closed');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    mongoose.connection.close();
  }
};

seedDatabase();
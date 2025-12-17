const calculateProfileCompletion = (user) => {
  const generalFields = [
    'name',
    'gender',
    'location',
    'currentLocation',
    'connectionGoal',
    'bio',
    'aboutMe',
    'dealMatch',
    'preferredGender',
    'hopingToFind',
    'profession.jobTitle',
    'profession.incomeRange',
    'religion',
    'smoking',
    'drinking',
    'height',
    'education',
    'images',
    'politicalAffliation',
    'selectedInterests',
    'selectedCauses',
    'selectedValuesInAPerson',
    'selectedPrompts',
    'selectedQuestions',
    'verified',
    // New lifestyle fields
    'personalityType',
    'covidVaxStatus',
    'communicationStyle',
    'loveLangShow',
    'loveLangReceive',
    'dietaryPreferences',
    'socialMediaStatus',
    'sleepingHabits',
    'weekendFun',
    'cannabis',
    'hardDrugs',
  ];

  const categoryFields = {
    lover: ['selectedLoveQuestions', 'havingKids', 'wantKids', 'selectedConnectionTypes'],
    bff: ['selectedPets', 'favoriteSports', 'relationshipStatus', 'selectedConnectionTypes'],
    'travel buddy': ['visitCountry', 'visitCity', 'dateTo', 'dateFrom', 'selectedConnectionTypes'],
  };

  const userCategory = user.category?.toLowerCase().trim();
  const requiredFields = [...generalFields];

  if (userCategory && categoryFields[userCategory]) {
    requiredFields.push(...categoryFields[userCategory]);
  }

  const calculateFilledFields = (fields) => {
    let filledFields = 0;

    fields.forEach((field) => {
      // Handle verified boolean
      if (field === 'verified') {
        if (user[field] === true) {
          filledFields++;
        }
        return;
      }

      const fieldParts = field.split('.');
      let value = user;

      // Navigate through nested objects
      for (const part of fieldParts) {
        if (!value || typeof value !== 'object') {
          value = undefined;
          break;
        }
        value = value[part];
        if (value === undefined || value === null) break;
      }

      // Check if field is filled
      if (value !== undefined && value !== null) {
        if (Array.isArray(value) && value.length > 0) {
          filledFields++;
        } else if (typeof value === 'object' && Object.keys(value).length > 0) {
          filledFields++;
        } else if (typeof value === 'string' && value.trim() !== '') {
          filledFields++;
        } else if (typeof value === 'number') {
          filledFields++;
        } else if (field === 'dateFrom' || field === 'dateTo') {
          if (!isNaN(Date.parse(value))) {
            filledFields++;
          }
        }
      }
    });

    return filledFields;
  };

  const filledFields = calculateFilledFields(requiredFields);
  const totalRequiredFields = requiredFields.length;
  const completion = Math.round((filledFields / totalRequiredFields) * 100);

  console.log('Profile Completion Debug:', {
    filledFields,
    totalRequiredFields,
    completion,
    category: userCategory,
  });

  return completion;
};

export default calculateProfileCompletion;
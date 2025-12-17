import mongoose from 'mongoose';

const privacyPolicySchema = new mongoose.Schema(
  {
    content: { type: String, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

const termsAndConditionsSchema = new mongoose.Schema(
  {
    content: { type: String, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

const PrivacyPolicy = mongoose.model('PrivacyPolicy', privacyPolicySchema);
const TermsAndConditions = mongoose.model('TermsAndConditions', termsAndConditionsSchema);

export { PrivacyPolicy, TermsAndConditions };

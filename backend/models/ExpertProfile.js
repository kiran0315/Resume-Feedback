const mongoose = require('mongoose');

const VerificationDocSchema = new mongoose.Schema({
  docType:     { type: String }, // 'degree', 'certificate', 'linkedin', 'id'
  docName:     { type: String },
  fileUrl:     { type: String },
  status:      { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  uploadedAt:  { type: Date, default: Date.now },
  reviewNote:  { type: String },
});

const ReviewSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rating:    { type: Number, min: 1, max: 5 },
  comment:   { type: String },
  createdAt: { type: Date, default: Date.now }
});

const ExpertProfileSchema = new mongoose.Schema({
  userId:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  title:            { type: String, default: 'Resume Expert' },
  company:          { type: String, default: '' },
  specialization:   { type: [String], default: [] },
  customSpecializations: { type: [String], default: [] },
  yearsExperience:  { type: Number, default: 0 },
  bio:              { type: String, default: '' },
  skills:           { type: [String], default: [] },
  pricePerMin:      { type: Number, default: 2 },
  isAvailable:      { type: Boolean, default: true },
  resumesReviewed:  { type: Number, default: 0 },
  totalSessions:    { type: Number, default: 0 },
  avgRating:        { type: Number, default: 0 },
  reviews:          [ReviewSchema],
  linkedIn:         { type: String, default: '' },
  website:          { type: String, default: '' },
  avatar:           { type: String, default: '' },
  // Verification
  verificationDocs: [VerificationDocSchema],
  isVerified:       { type: Boolean, default: false },
  verificationStatus: { type: String, enum: ['unverified', 'pending', 'verified', 'rejected'], default: 'unverified' },
}, { timestamps: true });

module.exports = mongoose.model('ExpertProfile', ExpertProfileSchema);
const mongoose = require('mongoose');

const SectionSchema = new mongoose.Schema({
  name:   { type: String },
  score:  { type: Number, default: 0 },
  status: { type: String, enum: ['good', 'warning', 'poor'], default: 'warning' },
  issues: { type: [String], default: [] },
  tips:   { type: [String], default: [] },
});

const ResumeSchema = new mongoose.Schema({
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  filename:        { type: String, default: '' },
  originalName:    { type: String, default: 'Resume' },
  overallScore:    { type: Number, default: 0 },
  atsScore:        { type: Number, default: 0 },
  sections:        { type: [SectionSchema], default: [] },
  topStrengths:    { type: [String], default: [] },
  topImprovements: { type: [String], default: [] },
  summary:         { type: String, default: '' },
  status:          { type: String, enum: ['processing', 'done', 'error'], default: 'processing' },
}, { timestamps: true });

module.exports = mongoose.model('Resume', ResumeSchema);
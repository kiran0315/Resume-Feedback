const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');

// Load or define ExpertProfile model
let ExpertProfile;
try { ExpertProfile = mongoose.model('ExpertProfile'); }
catch {
  const EP = new mongoose.Schema({
    userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    title:           { type: String, default: 'Resume Expert' },
    company:         { type: String, default: '' },
    bio:             { type: String, default: '' },
    yearsExperience: { type: Number, default: 0 },
    skills:          { type: [String], default: [] },
    specialization:  { type: [String], default: [] },
    pricePerMin:     { type: Number, default: 2 },
    isAvailable:     { type: Boolean, default: true },
    linkedIn:        { type: String, default: '' },
    website:         { type: String, default: '' },
    avgRating:       { type: Number, default: 0 },
    resumesReviewed: { type: Number, default: 0 },
    reviews:         { type: Array, default: [] },
  }, { timestamps: true });
  ExpertProfile = mongoose.model('ExpertProfile', EP);
}

let User;
try { User = mongoose.model('User'); }
catch { User = require('../models/User'); }

// ── GET /api/experts  — all experts with user info ───
router.get('/', protect, async (req, res) => {
  try {
    const profiles = await ExpertProfile.find().populate('userId', 'name email avatar role');
    res.json(profiles);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── GET /api/experts/me  — my expert profile ─────────
router.get('/me', protect, async (req, res) => {
  try {
    let profile = await ExpertProfile.findOne({ userId: req.user._id });
    if (!profile) profile = await ExpertProfile.create({ userId: req.user._id });
    res.json(profile);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── PUT /api/experts/me  — update my profile ─────────
router.put('/me', protect, async (req, res) => {
  try {
    const { title, company, bio, yearsExperience, skills, specialization,
            pricePerMin, isAvailable, linkedIn, website } = req.body;

    const update = {};
    if (title           !== undefined) update.title           = title;
    if (company         !== undefined) update.company         = company;
    if (bio             !== undefined) update.bio             = bio;
    if (yearsExperience !== undefined) update.yearsExperience = Number(yearsExperience);
    if (skills          !== undefined) update.skills          = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim()).filter(Boolean);
    if (specialization  !== undefined) update.specialization  = specialization;
    if (pricePerMin     !== undefined) update.pricePerMin     = Number(pricePerMin);
    if (isAvailable     !== undefined) update.isAvailable     = isAvailable;
    if (linkedIn        !== undefined) update.linkedIn        = linkedIn;
    if (website         !== undefined) update.website         = website;

    const profile = await ExpertProfile.findOneAndUpdate(
      { userId: req.user._id },
      { $set: update },
      { new: true, upsert: true }
    );
    res.json(profile);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── PUT /api/experts/price ────────────────────────────
router.put('/price', protect, async (req, res) => {
  try {
    const profile = await ExpertProfile.findOneAndUpdate(
      { userId: req.user._id },
      { pricePerMin: Number(req.body.pricePerMin) },
      { new: true, upsert: true }
    );
    res.json(profile);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── GET /api/experts/:id ──────────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const profile = await ExpertProfile.findById(req.params.id).populate('userId', 'name email avatar');
    if (!profile) return res.status(404).json({ message: 'Expert not found' });
    res.json(profile);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ── POST /api/experts/:id/review ─────────────────────
router.post('/:id/review', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const profile = await ExpertProfile.findById(req.params.id);
    if (!profile) return res.status(404).json({ message: 'Expert not found' });
    profile.reviews.push({ userId: req.user._id, rating, comment });
    const total = profile.reviews.reduce((sum, r) => sum + r.rating, 0);
    profile.avgRating = total / profile.reviews.length;
    await profile.save();
    res.json(profile);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
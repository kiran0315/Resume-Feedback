const express  = require('express');
const router   = express.Router();
const path     = require('path');
const fs       = require('fs');
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');
const upload   = require('../middleware/upload');
const { analyzeResume } = require('../utils/analyzeResume');

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// ── Define Resume model inline as fallback (prevents "not a function" errors) ──
let Resume;
try {
  Resume = mongoose.model('Resume');
} catch {
  const SectionSchema = new mongoose.Schema({
    name:   { type: String },
    score:  { type: Number },
    status: { type: String, enum: ['good', 'warning', 'poor'], default: 'warning' },
    issues: [String],
    tips:   [String],
  });

  const ResumeSchema = new mongoose.Schema({
    userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    filename:        { type: String },
    originalName:    { type: String },
    overallScore:    { type: Number },
    atsScore:        { type: Number },
    sections:        [SectionSchema],
    topStrengths:    [String],
    topImprovements: [String],
    summary:         { type: String },
    status:          { type: String, enum: ['processing', 'done', 'error'], default: 'processing' },
  }, { timestamps: true });

  Resume = mongoose.model('Resume', ResumeSchema);
}

// ── POST /api/resume/upload ──────────────────────────
const handleUpload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded. Please select a PDF or Word file.' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();

    // Create record immediately, analyze in background
    const resume = await Resume.create({
      userId:      req.user._id,
      originalName: req.file.originalname,
      filename:    req.file.filename,
      status:      'processing',
    });

    // Respond right away so frontend can start polling
    res.status(202).json({ resumeId: resume._id, message: 'Uploaded! Analyzing...' });

    // Background analysis
    setImmediate(async () => {
      try {
        const analysis = await analyzeResume(req.file.path, ext);

        await Resume.findByIdAndUpdate(resume._id, {
          overallScore:    analysis.overallScore    || 0,
          atsScore:        analysis.atsScore        || analysis.overallScore || 0,
          sections:        analysis.sections        || [],
          topStrengths:    analysis.strengths       || analysis.topStrengths    || [],
          topImprovements: analysis.improvements    || analysis.topImprovements || [],
          summary:         analysis.summary         || '',
          status:          'done',
        });

        console.log('✅ Analysis complete for resume:', resume._id);
      } catch (err) {
        console.error('❌ Analysis failed:', err.message);
        await Resume.findByIdAndUpdate(resume._id, {
          status:  'error',
          summary: 'Analysis failed: ' + err.message,
        });
      }
    });

  } catch (err) {
    console.error('Upload route error:', err);
    res.status(500).json({ message: err.message || 'Upload failed' });
  }
};

router.post('/upload',  protect, upload.single('resume'), handleUpload);
router.post('/analyze', protect, upload.single('resume'), handleUpload); // alias

// ── GET /api/resume  — history ───────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(resumes);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── GET /api/resume/history  — alias ────────────────
router.get('/history', protect, async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(resumes);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── GET /api/resume/:id  — poll result ──────────────
router.get('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid resume ID' });
    }
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    res.json(resume);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── DELETE /api/resume/:id ───────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) return res.status(404).json({ message: 'Not found' });
    const fp = path.join(uploadsDir, resume.filename || '');
    if (resume.filename && fs.existsSync(fp)) fs.unlinkSync(fp);
    await resume.deleteOne();
    res.json({ message: 'Deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
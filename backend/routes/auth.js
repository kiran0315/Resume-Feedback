const express  = require('express');
const router   = express.Router();
const crypto   = require('crypto');
const jwt      = require('jsonwebtoken');
const User     = require('../models/User');
const ExpertProfile = require('../models/ExpertProfile');
const { protect } = require('../middleware/auth');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'resumepro_dev_secret', { expiresIn: '7d' });

// ── REGISTER ──────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required.' });

    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists)
      return res.status(400).json({ message: 'This email is already registered. Please sign in.' });

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: role || 'user',
      isVerified: true,
    });

    if (user.role === 'expert') {
      await ExpertProfile.create({ userId: user._id });
    }

    const token = signToken(user._id);
    return res.status(201).json({
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
    });
  } catch (err) {
    console.error('REGISTER ERROR:', err);
    return res.status(500).json({ message: err.message || 'Registration failed on server.' });
  }
});

// ── LOGIN ──────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required.' });

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user)
      return res.status(401).json({ message: 'No account found with this email.' });

    if (!user.password)
      return res.status(401).json({ message: 'This account uses Google sign-in. Use "Continue with Google".' });

    if (role && user.role !== role)
      return res.status(403).json({
        message: `This is a ${user.role} account. Please select "${user.role === 'expert' ? 'Resume Expert' : 'Job Seeker'}" tab.`,
      });

    const match = await user.matchPassword(password);
    if (!match)
      return res.status(401).json({ message: 'Incorrect password. Please try again.' });

    const token = signToken(user._id);
    return res.json({
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
    });
  } catch (err) {
    console.error('LOGIN ERROR:', err);
    return res.status(500).json({ message: err.message || 'Login failed on server.' });
  }
});

// ── FORGOT PASSWORD ────────────────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email?.toLowerCase().trim() });
    if (!user)
      return res.status(404).json({ message: 'No account found with that email.' });

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.resetToken   = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetTokenExp= new Date(Date.now() + 30 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password/${rawToken}`;
    console.log('🔑 Password reset URL:', resetUrl);

    // Try email (optional)
    try {
      if (process.env.EMAIL_USER && process.env.EMAIL_USER !== 'your_email@gmail.com') {
        const nodemailer = require('nodemailer');
        const t = nodemailer.createTransport({
          host: process.env.EMAIL_HOST, port: process.env.EMAIL_PORT,
          auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        });
        await t.sendMail({
          from: `ResumePro <${process.env.EMAIL_USER}>`,
          to: user.email,
          subject: 'Password Reset',
          html: `<p>Reset your password: <a href="${resetUrl}">${resetUrl}</a>. Expires in 30 minutes.</p>`,
        });
      }
    } catch (e) { console.log('Email skipped:', e.message); }

    return res.json({ message: 'Reset link sent! Check your email (or server console for dev).', resetUrl });
  } catch (err) {
    console.error('FORGOT PW ERROR:', err);
    return res.status(500).json({ message: err.message });
  }
});

// ── RESET PASSWORD ─────────────────────────
router.post('/reset-password/:token', async (req, res) => {
  try {
    const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({ resetToken: hashed, resetTokenExp: { $gt: Date.now() } });
    if (!user) return res.status(400).json({ message: 'Reset link is invalid or has expired.' });
    user.password     = req.body.password;
    user.resetToken   = undefined;
    user.resetTokenExp= undefined;
    await user.save();
    return res.json({ message: 'Password reset successfully! You can now sign in.' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// ── GOOGLE OAUTH ────────────────────────────
const GOOGLE_OK = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID !== 'your_google_client_id';

if (GOOGLE_OK) {
  const passport = require('passport');
  const { Strategy } = require('passport-google-oauth20');
  passport.use(new Strategy({
    clientID:     process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL:  process.env.GOOGLE_CALLBACK_URL,
  }, async (at, rt, profile, done) => {
    try {
      let user = await User.findOne({ googleId: profile.id });
      if (!user) user = await User.create({
        name: profile.displayName, email: profile.emails[0].value,
        googleId: profile.id, avatar: profile.photos[0]?.value || '', isVerified: true,
      });
      return done(null, user);
    } catch (e) { return done(e, null); }
  }));
}

router.get('/google', (req, res, next) => {
  if (!GOOGLE_OK) {
    return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/login?error=Google+OAuth+not+configured`);
  }
  require('passport').authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

router.get('/google/callback', (req, res, next) => {
  if (!GOOGLE_OK) return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/login?error=oauth`);
  require('passport').authenticate('google', { session: false, failureRedirect: `${process.env.CLIENT_URL}/login?error=google_failed` })(req, res, next);
}, (req, res) => {
  const token = signToken(req.user._id);
  res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/auth-callback?token=${token}&role=${req.user.role}`);
});

// ── ME / UPDATE / CHANGE PW ─────────────────
router.get('/me', protect, (req, res) =>
  res.json({ user: { _id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role, avatar: req.user.avatar } })
);

router.put('/update-profile', protect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { name: req.body.name, avatar: req.body.avatar }, { new: true });
    res.json({ user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/change-password', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!await user.matchPassword(req.body.currentPassword))
      return res.status(400).json({ message: 'Current password is incorrect.' });
    user.password = req.body.newPassword;
    await user.save();
    res.json({ message: 'Password changed successfully.' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
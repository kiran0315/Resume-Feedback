const express   = require('express');
const http      = require('http');
const { Server }= require('socket.io');
const mongoose  = require('mongoose');
const cors      = require('cors');
const dotenv    = require('dotenv');
const passport  = require('passport');
const path      = require('path');

dotenv.config();

const app    = express();
const server = http.createServer(app);

// ── CORS — allow all origins in development ──
app.use(cors({ origin: true, credentials: true }));
app.options('*', cors({ origin: true, credentials: true }));

app.use(express.json());
app.use(passport.initialize());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Health check (test this at http://localhost:5000/api/health) ──
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), message: 'Backend is running!' });
});

// ── Routes ──
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/resume',    require('./routes/resume'));
app.use('/api/experts',   require('./routes/expert'));
app.use('/api/chat',      require('./routes/chat'));
app.use('/api/templates', require('./routes/templates'));

// ── Socket.io ──
const io = new Server(server, { cors: { origin: true, credentials: true } });
require('./socket')(io);

// ── MongoDB ──
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/resume-feedback')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(e  => console.error('❌ MongoDB error:', e.message));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔍 Test backend: http://localhost:${PORT}/api/health`);
});

// Wallet route (appended)
try { app.use('/api/wallet', require('./routes/wallet')); } catch(e) { console.log('Wallet route:', e.message); }
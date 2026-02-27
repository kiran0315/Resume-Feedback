# 📑 ResumeFeedback — Full Stack MERN Application

AI-powered resume analysis platform with expert consultations, ATS templates, real-time chat, and video calls.

---

## 🚀 Features
- ✅ **AI Resume Analysis** — Claude AI scores your resume out of 100 with section-level feedback
- ✅ **ATS Templates** — 6 downloadable LaTeX templates with ATS scores
- ✅ **Score History** — Track your improvement over time
- ✅ **Expert Consultations** — Chat & video call with resume experts
- ✅ **Dual Login** — Separate portals for Job Seekers and Resume Experts
- ✅ **Google OAuth** — Sign in with Google
- ✅ **Real-time Chat** — Socket.io powered messaging
- ✅ **Video Calls** — WebRTC peer-to-peer video calls
- ✅ **Expert Pricing** — Experts set their own consultation rate
- ✅ **Settings** — Profile, notifications, privacy, logout

---

## 🛠️ Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Anthropic API Key — https://console.anthropic.com

### 1. Backend Setup
```bash
cd backend
npm install
# Edit .env with your values (see below)
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm start
```

---

## ⚙️ Environment Variables (backend/.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/resume-feedback
JWT_SECRET=change_this_to_something_secure
JWT_EXPIRE=7d

# Get from https://console.anthropic.com
ANTHROPIC_API_KEY=sk-ant-...

# Google OAuth (optional) — https://console.cloud.google.com
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Email (for password reset) — use Gmail App Password
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password

CLIENT_URL=http://localhost:3000
```

---

## 📁 Project Structure

```
resume-feedback/
├── backend/
│   ├── models/         # Mongoose schemas (User, Resume, Message)
│   ├── routes/         # Express routes (auth, resume, expert, chat, templates)
│   ├── middleware/     # JWT auth, file upload (Multer)
│   ├── utils/          # Claude AI resume analyzer
│   ├── socket.js       # Socket.io + WebRTC signaling
│   └── server.js       # Entry point
│
└── frontend/
    └── src/
        ├── components/ # Sidebar, ScoreGauge, VideoCall
        ├── pages/      # All 12 pages
        ├── context/    # Auth context
        └── api.js      # Axios calls
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user or expert |
| POST | /api/auth/login | Login (role-aware) |
| POST | /api/auth/forgot-password | Send reset email |
| GET | /api/auth/google | Google OAuth |
| POST | /api/resume/analyze | Upload & analyze resume |
| GET | /api/resume/history | Get user's resume history |
| GET | /api/experts | List all experts |
| PUT | /api/experts/profile/price | Update expert price |
| GET | /api/chat/:userId | Get conversation |
| GET | /api/templates | List templates |
| GET | /api/templates/:id/download | Download template |

---

## 💡 Notes
- Resume analysis requires a valid **ANTHROPIC_API_KEY**
- Video calls use WebRTC (requires HTTPS in production)
- For production, add a TURN server for WebRTC reliability

import axios from 'axios';

// Direct URL - bypasses React proxy entirely
const BASE = 'http://localhost:5000';

const API = axios.create({
  baseURL: `${BASE}/api`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('rf_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (!err.response) {
      err.message = 'Cannot connect to server at http://localhost:5000. Is the backend running?';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────
export const register       = (d)    => API.post('/auth/register', d);
export const login          = (d)    => API.post('/auth/login', d);
export const getMe          = ()     => API.get('/auth/me');
export const forgotPw       = (d)    => API.post('/auth/forgot-password', d);
export const forgotPassword = (d)    => API.post('/auth/forgot-password', d);
export const resetPw        = (t, d) => API.post(`/auth/reset-password/${t}`, d);
export const resetPassword  = (t, d) => API.post(`/auth/reset-password/${t}`, d);
export const updateProfile  = (d)    => API.put('/auth/update-profile', d);
export const changePw       = (d)    => API.put('/auth/change-password', d);

// ── Resume ────────────────────────────────────────────
export const uploadResume    = (fd)  => API.post('/resume/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
export const analyzeResume   = (fd)  => API.post('/resume/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
export const getResumeResult = (id)  => API.get(`/resume/${id}`);
export const getResume       = (id)  => API.get(`/resume/${id}`);
export const getResumeHistory= ()    => API.get('/resume');
export const getHistory      = ()    => API.get('/resume');
export const deleteResume    = (id)  => API.delete(`/resume/${id}`);

// ── Experts ───────────────────────────────────────────
export const getExperts          = ()  => API.get('/experts');
export const getExpert           = (id)=> API.get(`/experts/${id}`);
export const getMyExpertProfile  = ()  => API.get('/experts/me');
export const updateExpertProfile = (d) => API.put('/experts/me', d);
export const updateExpertPrice   = (d) => API.put('/experts/price', d);
export const updatePrice         = (d) => API.put('/experts/price', d);
export const toggleAvailability  = (d) => API.put('/experts/me', d);

// ── Chat ──────────────────────────────────────────────
export const getConversations  = ()      => API.get('/chat/conversations');
export const startConversation = (d)     => API.post('/chat/conversations', d);
export const getMessages       = (id)    => API.get(`/chat/${id}/messages`);
export const sendMessage       = (id, d) => API.post(`/chat/${id}/messages`, d);
export const addNote           = (id, t) => API.post(`/chat/${id}/messages`, { text: t });

// ── Wallet ────────────────────────────────────────────
export const getWallet     = ()    => API.get('/wallet');
export const addMoney      = (d)   => API.post('/wallet/add', d);
export const deductMoney   = (d)   => API.post('/wallet/deduct', d);

export default API;
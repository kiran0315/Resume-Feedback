import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import './index.css';

import LandingPage       from './pages/LandingPage';
import AuthPage          from './pages/AuthPage';
import UserDashboard     from './pages/UserDashboard';
import ExpertDashboard   from './pages/ExpertDashboard';
import ExpertProfilePage from './pages/ExpertProfilePage';
import ResumeUploadPage  from './pages/ResumeUploadPage';
import ResumeHistoryPage from './pages/ResumeHistoryPage';
import ResumeDetailPage  from './pages/ResumeDetailPage';
import TemplatesPage     from './pages/TemplatesPage';
import ExpertsPage       from './pages/ExpertsPage';
import ChatPage          from './pages/ChatPage';
import SettingsPage      from './pages/SettingsPage';
import WalletPage       from './pages/WalletPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"             element={<LandingPage />} />
          <Route path="/login"        element={<AuthPage />} />
          <Route path="/auth-callback" element={<AuthPage />} />

          {/* Dashboard */}
          <Route path="/dashboard"    element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />

          {/* Upload Resume — both URL patterns */}
          <Route path="/upload"         element={<ProtectedRoute><ResumeUploadPage /></ProtectedRoute>} />
          <Route path="/resume/upload"  element={<ProtectedRoute><ResumeUploadPage /></ProtectedRoute>} />

          {/* Score History — both URL patterns */}
          <Route path="/history"        element={<ProtectedRoute><ResumeHistoryPage /></ProtectedRoute>} />
          <Route path="/resume/history" element={<ProtectedRoute><ResumeHistoryPage /></ProtectedRoute>} />

          {/* Individual resume result */}
          <Route path="/resume/:id"     element={<ProtectedRoute><ResumeDetailPage /></ProtectedRoute>} />

          {/* Templates */}
          <Route path="/templates"      element={<ProtectedRoute><TemplatesPage /></ProtectedRoute>} />

          {/* Experts */}
          <Route path="/experts"        element={<ProtectedRoute><ExpertsPage /></ProtectedRoute>} />

          {/* Chat / Messages */}
          <Route path="/chat"           element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
          <Route path="/chat/:id"       element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
          <Route path="/messages"       element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />

          {/* Settings */}
          <Route path="/settings"       element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/wallet"        element={<ProtectedRoute role="user"><WalletPage /></ProtectedRoute>} />

          {/* Expert routes — both URL patterns */}
          <Route path="/expert"           element={<ProtectedRoute role="expert"><ExpertDashboard /></ProtectedRoute>} />
          <Route path="/expert/dashboard" element={<ProtectedRoute role="expert"><ExpertDashboard /></ProtectedRoute>} />
          <Route path="/expert/profile"   element={<ProtectedRoute role="expert"><ExpertProfilePage /></ProtectedRoute>} />
          <Route path="/expert/pricing"   element={<ProtectedRoute role="expert"><ExpertDashboard /></ProtectedRoute>} />

          {/* Catch-all — redirect to dashboard if logged in, home if not */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
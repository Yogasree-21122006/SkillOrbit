import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { ResumeNew } from './pages/ResumeNew';
import { ResumeList } from './pages/ResumeList';
import { TemplateGallery } from './pages/TemplateGallery';
import { JobSearch } from './pages/JobSearch';
import { JobMatch } from './pages/JobMatch';
import { InterviewNew } from './pages/InterviewNew';
import { InterviewSession } from './pages/InterviewSession';
import { InterviewSummary } from './pages/InterviewSummary';
import { Results } from './pages/Results';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';

const App: React.FC = () => {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            {/* Public Landing & Auth Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/resume/templates" element={<ProtectedRoute><TemplateGallery /></ProtectedRoute>} />
            <Route path="/resume/new" element={<ProtectedRoute><ResumeNew /></ProtectedRoute>} />
            <Route path="/resume/edit/:id" element={<ProtectedRoute><ResumeNew /></ProtectedRoute>} />
            <Route path="/resume/list" element={<ProtectedRoute><ResumeList /></ProtectedRoute>} />
            <Route path="/job-search" element={<ProtectedRoute><JobSearch /></ProtectedRoute>} />
            <Route path="/job-match/:id" element={<ProtectedRoute><JobMatch /></ProtectedRoute>} />
            <Route path="/interview/new" element={<ProtectedRoute><InterviewNew /></ProtectedRoute>} />
            <Route path="/interview/session/:id" element={<ProtectedRoute><InterviewSession /></ProtectedRoute>} />
            <Route path="/interview/session/:id/summary" element={<ProtectedRoute><InterviewSummary /></ProtectedRoute>} />
            <Route path="/results" element={<ProtectedRoute><Results /></ProtectedRoute>} />

            {/* Fallback Redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;

import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx'; 
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import TpoDashboard from './pages/TpoDashboard.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import RecruiterDashboard from './pages/RecruiterDashboard.jsx';

// --- IMPORT THE NEW PAGE ---
import StudentJobDetails from './pages/StudentJobDetails.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Dashboards */}
      <Route path="/student/dashboard" element={<StudentDashboard />} />
      <Route path="/tpo/dashboard" element={<TpoDashboard />} />
      <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
      
      {/* --- ADD THIS NEW ROUTE --- */}
      <Route path="/student/job/:jobId" element={<StudentJobDetails />} />
      
    </Routes>
  );
}
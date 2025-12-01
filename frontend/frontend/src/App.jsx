import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx'; // For your homepage
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import TpoDashboard from './pages/TpoDashboard.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import RecruiterDashboard from './pages/RecruiterDashboard.jsx';

    export default function App() {
      return (
        <Routes>
          {/* Routes WITH Navbar and Footer */}
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
          </Route>

          {/* Standalone routes WITHOUT the main layout */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/tpo/dashboard" element={<TpoDashboard />} />
           <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
        </Routes>
      );
    }

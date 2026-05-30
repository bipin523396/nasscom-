import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import PatientDashboard from './pages/PatientDashboard';
import FaceScanPage from './pages/FaceScanPage';
import EmergencyPage from './pages/EmergencyPage';
import BillingPage from './pages/BillingPage';
import AppointmentsPage from './pages/AppointmentsPage';
import MedicalRecordsPage from './pages/MedicalRecordsPage';
import Layout from './components/Layout';
import AdminDoctorManagementPage from './pages/AdminDoctorManagementPage';
import TelehealthSessionPage from './pages/TelehealthSessionPage';
import DoctorContactPage from './pages/DoctorContactPage';
import EnhancedMonitoringDashboard from './components/health-monitoring/EnhancedMonitoringDashboard';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProtectedRoute from './components/ProtectedRoute';
import authService from './services/AuthService';

function App() {
  // Check if user is already logged in on app load
  useEffect(() => {
    // Initialize the auth service
    const checkAuth = async () => {
      // This will ensure the users collection exists in localStorage
      if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
      }
    };
    
    checkAuth();
  }, []);

  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <Routes>
        {/* Auth routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Protected routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout><HomePage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/face-scan" element={
          <ProtectedRoute>
            <Layout><FaceScanPage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/patient-dashboard" element={
          <ProtectedRoute>
            <Layout><PatientDashboard /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/emergency" element={
          <ProtectedRoute>
            <Layout><EmergencyPage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/billing" element={
          <ProtectedRoute>
            <Layout><BillingPage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/appointments" element={
          <ProtectedRoute>
            <Layout><AppointmentsPage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/records" element={
          <ProtectedRoute>
            <Layout><MedicalRecordsPage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/admin/doctors" element={
          <ProtectedRoute>
            <Layout><AdminDoctorManagementPage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/telehealth/:appointmentId" element={
          <ProtectedRoute>
            <TelehealthSessionPage />
          </ProtectedRoute>
        } />
        <Route path="/teleconsult" element={
          <ProtectedRoute>
            <Layout><TelehealthSessionPage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/monitoring" element={
          <ProtectedRoute>
            <Layout><EnhancedMonitoringDashboard patientId="patient123" /></Layout>
          </ProtectedRoute>
        } />
        
        {/* Redirect any unknown routes to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App
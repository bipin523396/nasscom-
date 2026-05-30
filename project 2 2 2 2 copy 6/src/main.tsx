import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';

// Components
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PatientDashboard from './pages/PatientDashboard';
import AppointmentsPage from './pages/AppointmentsPage';
import MedicalRecordsPage from './pages/MedicalRecordsPage';
import BillingPage from './pages/BillingPage';
import TelehealthSessionPage from './pages/TelehealthSessionPage';
import EmergencyPage from './pages/EmergencyPage';
import DoctorContactPage from './pages/DoctorContactPage';
import FaceScanPage from './pages/FaceScanPage';
import AdminDoctorManagementPage from './pages/AdminDoctorManagementPage';

// Create a root element
const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

// Render the app
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={
          <Layout>
            <HomePage />
          </Layout>
        } />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Protected routes - require authentication */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Layout>
              <PatientDashboard />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/appointments" element={
          <ProtectedRoute>
            <Layout>
              <AppointmentsPage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/medical-records" element={
          <ProtectedRoute>
            <Layout>
              <MedicalRecordsPage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/billing" element={
          <ProtectedRoute>
            <Layout>
              <BillingPage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/telehealth/:appointmentId" element={
          <ProtectedRoute>
            <TelehealthSessionPage />
          </ProtectedRoute>
        } />
        
        <Route path="/emergency" element={
          <ProtectedRoute>
            <Layout>
              <EmergencyPage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/doctors/:doctorId" element={
          <ProtectedRoute>
            <Layout>
              <DoctorContactPage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/face-scan" element={
          <ProtectedRoute>
            <FaceScanPage />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/doctors" element={
          <ProtectedRoute>
            <Layout>
              <AdminDoctorManagementPage />
            </Layout>
          </ProtectedRoute>
        } />
        
        {/* Redirect unknown routes to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
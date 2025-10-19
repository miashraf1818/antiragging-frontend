import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { Toaster } from 'react-hot-toast';

// Pages
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import NotFound from './pages/NotFound';

// Auth Components
import Login from './components/auth/Login';
import Register from './components/auth/Register';

// Student Components
import StudentDashboard from './components/student/StudentDashboard';
import ComplaintForm from './components/student/ComplaintForm';
import ComplaintCard from './components/student/ComplaintCard';
import StudentProfile from './components/student/StudentProfile';
import SubmitFeedback from './components/student/SubmitFeedback';

// Admin Components
import AdminDashboard from './components/admin/AdminDashboard';

// Squad Components
import SquadDashboard from './components/squad/SquadDashboard';

// Principal Components
import PrincipalDashboard from './components/principal/PrincipalDashboard';

// ✅ SIMPLIFIED Protected Route - NO useState, NO useEffect!
function ProtectedRoute({ children, allowedRoles }) {
  const token = sessionStorage.getItem('token');
  const userRole = sessionStorage.getItem('userRole');

  console.log('🛡️ ProtectedRoute:', { 
    hasToken: !!token, 
    userRole, 
    allowedRoles,
    path: window.location.pathname 
  });

  // No token = redirect to login
  if (!token) {
    console.log('❌ No token found, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  // Verify token is valid
  try {
    const decoded = jwtDecode(token);
    const now = Date.now() / 1000;
    
    // Check if token expired
    if (decoded.exp < now) {
      console.log('❌ Token expired');
      sessionStorage.clear();
      return <Navigate to="/login" replace />;
    }

    // Check role permission
    if (allowedRoles && !allowedRoles.includes(userRole)) {
      console.log('❌ Wrong role:', userRole, 'allowed:', allowedRoles);
      return <Navigate to="/" replace />;
    }

    console.log('✅ Auth check passed!');
    return children;
    
  } catch (error) {
    console.error('❌ Token decode error:', error);
    sessionStorage.clear();
    return <Navigate to="/login" replace />;
  }
}

// ✅ SIMPLIFIED App Component - NO auth check, NO state!
function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Student Routes */}
        <Route 
          path="/student/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/student/submit-complaint" 
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <ComplaintForm />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/student/complaint/:id" 
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <ComplaintCard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/student/profile" 
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentProfile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/student/feedback/:complaintId" 
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <SubmitFeedback />
            </ProtectedRoute>
          } 
        />
        
        {/* Principal Routes */}
        <Route 
          path="/principal/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['principal']}>
              <PrincipalDashboard />
            </ProtectedRoute>
          } 
        />
        
        {/* Squad Routes */}
        <Route 
          path="/squad/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['squad']}>
              <SquadDashboard />
            </ProtectedRoute>
          } 
        />
        
        {/* Admin Routes */}
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        
        {/* Catch-all - 404 Page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;

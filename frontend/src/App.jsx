import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import ApplicationForm from './pages/ApplicationForm';
import ApplicationStatus from './pages/ApplicationStatus';
import EmployeeDashboard from './pages/EmployeeDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';

import { AuthProvider } from './context/AuthContext';
import { ApplicationProvider } from './context/ApplicationContext';

function NotFound() {
  return (
    <main style={{ textAlign: 'center', padding: '80px 20px' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '12px' }}>404 - Page Not Found</h1>
      <p style={{ marginBottom: '24px' }}>The page you are looking for does not exist.</p>
      <NavLink to="/" className="btn btn-primary">
        Return to Home
      </NavLink>
    </main>
  );
}

function App() {
  return (
    <AuthProvider>
      <ApplicationProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/apply" element={<ApplicationForm />} />
            <Route path="/status" element={<ApplicationStatus />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roleRequired="EMPLOYEE">
                  <EmployeeDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ApplicationProvider>
    </AuthProvider>
  );
}

export default App;

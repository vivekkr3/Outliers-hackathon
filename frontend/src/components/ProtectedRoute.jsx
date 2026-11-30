import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, roleRequired }) {
  const { user, token, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <p className="text-muted">Verifying session...</p>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roleRequired && user.role !== roleRequired) {
    return (
      <main style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2>Access Restricted</h2>
        <p className="text-muted" style={{ margin: '12px 0 24px' }}>
          This portal requires {roleRequired} privileges. You are currently logged in as {user.role}.
        </p>
        <Navigate to="/" replace />
      </main>
    );
  }

  return children;
}

export default ProtectedRoute;

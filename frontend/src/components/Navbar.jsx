import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, User, LogOut, LogIn, UserPlus, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar-container" style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--surface)' }}>
      <nav className="navbar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1280px', margin: '0 auto', padding: '16px 24px' }}>
        <NavLink to="/" className="logo" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary)' }}>
          <ShieldCheck size={28} />
          <span>OnboardIQ</span>
        </NavLink>

        <div className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <NavLink to="/" end style={({ isActive }) => ({ color: isActive ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600 })}>
            Home
          </NavLink>

          <NavLink to="/apply" style={({ isActive }) => ({ color: isActive ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600 })}>
            Apply Now
          </NavLink>

          <NavLink to="/status" style={({ isActive }) => ({ color: isActive ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600 })}>
            Track Application
          </NavLink>

          <NavLink to="/admin" style={({ isActive }) => ({ color: isActive ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600 })}>
            Employee Portal
          </NavLink>
        </div>

        <div className="nav-auth" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ textAlign: 'right', lineHeight: 1.2 }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>
                  {user.name}
                </span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: user.role === 'EMPLOYEE' ? '#0f766e' : '#475569',
                    backgroundColor: user.role === 'EMPLOYEE' ? '#ccfbf1' : '#f1f5f9',
                    padding: '2px 6px',
                    borderRadius: '4px'
                  }}
                >
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-secondary"
                style={{ padding: '6px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                title="Log Out"
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <NavLink
                to="/login"
                className="btn btn-secondary"
                style={{ padding: '6px 14px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <LogIn size={15} />
                Sign In
              </NavLink>
              <NavLink
                to="/register"
                className="btn btn-primary"
                style={{ padding: '6px 14px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <UserPlus size={15} />
                Register
              </NavLink>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;

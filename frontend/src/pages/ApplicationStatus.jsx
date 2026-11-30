import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Search, Clock, CheckCircle, AlertTriangle, XCircle, ArrowRight, FileText, UserCheck, RefreshCw } from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

function ApplicationStatus() {
  const [searchParams] = useSearchParams();
  const initialAppId = searchParams.get('id') || '';

  const [searchId, setSearchId] = useState(initialAppId);
  const [application, setApplication] = useState(null);
  const [history, setHistory] = useState([]);
  const [userApplications, setUserApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // If user is authenticated, load their applications list
  useEffect(() => {
    async function loadUserApps() {
      if (isAuthenticated) {
        try {
          const list = await applicationService.listApplications();
          setUserApplications(list);
          if (!searchId && list.length > 0) {
            fetchApplicationDetails(list[0].applicationId || list[0]._id);
          }
        } catch (err) {
          console.warn('Could not load user applications:', err);
        }
      }
    }
    loadUserApps();
  }, [isAuthenticated]);

  useEffect(() => {
    if (initialAppId) {
      fetchApplicationDetails(initialAppId);
    }
  }, [initialAppId]);

  const fetchApplicationDetails = async (idToFetch) => {
    if (!idToFetch.trim()) return;
    setLoading(true);
    setError('');

    try {
      const app = await applicationService.getApplication(idToFetch.trim());
      setApplication(app);
      setSearchId(app.applicationId || app._id);

      try {
        const hist = await applicationService.getApplicationHistory(app._id);
        setHistory(hist);
      } catch {
        setHistory([]);
      }
    } catch (err) {
      setApplication(null);
      setError(err.message || 'Application not found or unauthorized.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchApplicationDetails(searchId);
  };

  const handleFixCorrections = () => {
    if (application) {
      navigate(`/apply?edit=${application._id}`);
    }
  };

  return (
    <main style={{ maxWidth: '960px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Track Your Application</h1>
        <p>Monitor your onboarding progress, employee review notes, and submission history in real-time.</p>
      </div>

      {/* Lookup Bar */}
      <div className="card" style={{ padding: '20px', marginBottom: '30px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Application Reference ID (e.g. APP-2026-XXXXX)"
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.95rem'
              }}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !searchId.trim()}
            style={{ padding: '0 24px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Search size={18} />
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {/* Quick select from user's known applications */}
        {userApplications.length > 0 && (
          <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              Your applications on file:
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {userApplications.map((app) => (
                <button
                  key={app._id}
                  type="button"
                  onClick={() => fetchApplicationDetails(app.applicationId || app._id)}
                  style={{
                    backgroundColor: application?._id === app._id ? 'var(--primary-light)' : '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    padding: '4px 10px',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <FileText size={13} />
                  <strong>{app.applicationId || app._id.substring(0, 8)}</strong>
                  <StatusBadge status={app.status} size="small" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            backgroundColor: '#fef2f2',
            color: 'var(--danger)',
            border: '1px solid #fecaca',
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '24px'
          }}
        >
          <AlertTriangle size={20} />
          <div>
            <strong>Lookup failed:</strong> {error}
            <div style={{ fontSize: '0.82rem', marginTop: '4px' }}>
              Please ensure you are logged in with the account that created the application.
            </div>
          </div>
        </div>
      )}

      {application && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          {/* Main Info */}
          <div>
            <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Application Reference
                  </span>
                  <h2 style={{ fontSize: '1.4rem', margin: '4px 0 0', color: 'var(--text-primary)' }}>
                    {application.applicationId || application._id}
                  </h2>
                </div>
                <StatusBadge status={application.status} size="medium" />
              </div>

              {/* Status Banner */}
              {application.status === 'NEEDS_CORRECTION' && (
                <div
                  style={{
                    backgroundColor: '#fff7ed',
                    border: '1px solid #ffedd5',
                    borderRadius: '8px',
                    padding: '16px',
                    marginBottom: '20px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ea580c', fontWeight: 700, marginBottom: '6px' }}>
                    <AlertTriangle size={20} />
                    Employee Correction Requested
                  </div>
                  <p style={{ margin: '0 0 12px', fontSize: '0.9rem', color: '#9a3412' }}>
                    {application.employeeFeedback || 'Please update your uploaded documents or form details as requested by the review team.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleFixCorrections}
                    className="btn btn-primary"
                    style={{ fontSize: '0.88rem', padding: '8px 16px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <RefreshCw size={15} />
                    Edit & Resubmit Application
                  </button>
                </div>
              )}

              {application.status === 'APPROVED' && (
                <div
                  style={{
                    backgroundColor: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    borderRadius: '8px',
                    padding: '16px',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    color: '#065f46'
                  }}
                >
                  <CheckCircle size={24} style={{ color: '#059669', flexShrink: 0 }} />
                  <div>
                    <strong>Application Approved!</strong>
                    <div style={{ fontSize: '0.85rem', marginTop: '2px' }}>
                      Your onboarding documents and details have been verified by our compliance team. Welcome aboard!
                    </div>
                  </div>
                </div>
              )}

              {/* Details Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '16px',
                  borderTop: '1px solid #f1f5f9',
                  paddingTop: '18px'
                }}
              >
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Applicant</span>
                  <div style={{ fontWeight: 600 }}>{application.fullName}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{application.email}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Service Tier</span>
                  <div style={{ fontWeight: 600, textTransform: 'uppercase' }}>{application.serviceType}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Submitted On</span>
                  <div style={{ fontWeight: 600 }}>
                    {application.submittedAt ? new Date(application.submittedAt).toLocaleDateString() : 'Draft stage'}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Completeness</span>
                  <div style={{ fontWeight: 700, color: 'var(--primary)' }}>{application.completenessScore}%</div>
                </div>
              </div>
            </div>

            {/* Audit History Timeline */}
            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Status Timeline & Audit History</h3>
              {history.length === 0 ? (
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>No status changes recorded yet.</p>
              ) : (
                <div style={{ position: 'relative', paddingLeft: '24px' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '8px',
                      top: '6px',
                      bottom: '6px',
                      width: '2px',
                      backgroundColor: '#e2e8f0'
                    }}
                  />
                  {history.map((hist, index) => (
                    <div key={hist._id || index} style={{ position: 'relative', marginBottom: '20px' }}>
                      <div
                        style={{
                          position: 'absolute',
                          left: '-20px',
                          top: '2px',
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--primary)'
                        }}
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <StatusBadge status={hist.newStatus} size="small" />
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          by {hist.actorRole} ({new Date(hist.createdAt).toLocaleString()})
                        </span>
                      </div>
                      {hist.remarks && (
                        <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                          {hist.remarks}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <div className="card" style={{ padding: '20px', marginBottom: '20px' }}>
              <h4 style={{ fontSize: '0.95rem', marginBottom: '12px' }}>Uploaded Documents</h4>
              {(!application.documents || application.documents.length === 0) ? (
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>No documents uploaded yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {application.documents.map((doc) => (
                    <div
                      key={doc._id}
                      style={{
                        padding: '10px',
                        borderRadius: '6px',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        fontSize: '0.85rem'
                      }}
                    >
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{doc.documentType}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {doc.originalName} ({((doc.fileSize || 0) / 1024 / 1024).toFixed(2)} MB)
                      </div>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          color: '#059669',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          marginTop: '4px'
                        }}
                      >
                        <CheckCircle size={11} /> Cloudinary Authenticated
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card" style={{ padding: '20px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
              <h4 style={{ fontSize: '0.95rem', color: '#166534', marginBottom: '8px' }}>Security & Verification</h4>
              <p style={{ fontSize: '0.82rem', color: '#14532d', margin: 0 }}>
                OnboardIQ uses server-side deterministic verification combined with authenticated Cloudinary asset controls. Personal data is never exposed publicly.
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default ApplicationStatus;

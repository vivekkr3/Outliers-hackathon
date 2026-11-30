import React, { useState, useEffect } from 'react';
import {
  Users,
  FileCheck,
  Clock,
  AlertTriangle,
  XCircle,
  CheckCircle,
  Search,
  Filter,
  Eye,
  FileText,
  Sparkles,
  Download,
  Send,
  RefreshCw,
  Check,
  ShieldCheck
} from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { documentService } from '../services/documentService';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

function EmployeeDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    needsCorrection: 0
  });
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected application for review drawer / modal
  const [selectedApp, setSelectedApp] = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [reviewActionLoading, setReviewActionLoading] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState('');
  const [actionErrorMessage, setActionErrorMessage] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, [filterStatus]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const statsData = await applicationService.getDashboardStats();
      setStats(statsData);

      const params = filterStatus !== 'ALL' ? { status: filterStatus } : {};
      const listData = await applicationService.listApplications(params);
      setApplications(listData);
    } catch (err) {
      console.error('Failed to load employee dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectApplication = async (app) => {
    try {
      const fullApp = await applicationService.getApplication(app._id);
      setSelectedApp(fullApp);
      setReviewNote(fullApp.employeeFeedback || '');
      setActionSuccessMessage('');
      setActionErrorMessage('');
    } catch (err) {
      console.error('Error fetching full application:', err);
    }
  };

  const handleReviewAction = async (action) => {
    if (!selectedApp) return;

    if (action === 'APPROVE' && selectedApp.completenessScore < 100) {
      setActionErrorMessage('Cannot approve an incomplete application (completeness must be 100%).');
      return;
    }

    if (action === 'REQUEST_CORRECTION' && !reviewNote.trim()) {
      setActionErrorMessage('Please provide specific feedback notes explaining what corrections are needed.');
      return;
    }

    setReviewActionLoading(true);
    setActionErrorMessage('');
    setActionSuccessMessage('');

    try {
      const updated = await applicationService.reviewApplication(selectedApp._id, {
        action,
        feedback: reviewNote.trim()
      });

      setSelectedApp(updated);
      setActionSuccessMessage(`Application successfully updated to ${updated.status}.`);
      loadDashboardData();
    } catch (err) {
      setActionErrorMessage(err.message || 'Failed to submit review action.');
    } finally {
      setReviewActionLoading(false);
    }
  };

  const handleDownloadDoc = async (docId) => {
    if (!selectedApp) return;
    try {
      const res = await documentService.getDownloadUrl(selectedApp._id, docId);
      if (res.downloadUrl) {
        window.open(res.downloadUrl, '_blank');
      } else {
        alert('Could not generate secure download link.');
      }
    } catch (err) {
      alert(err.message || 'Failed to authorize document download.');
    }
  };

  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      (app.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (app.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (app.applicationId || app._id).toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <main style={{ maxWidth: '1280px', margin: '0 auto', paddingBottom: '60px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '1.8rem', margin: 0 }}>Compliance Review Portal</h1>
            <span
              style={{
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary-dark)',
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: '4px'
              }}
            >
              STAFF ACCESS
            </span>
          </div>
          <p style={{ marginTop: '4px' }}>
            Logged in as <strong>{user?.name}</strong> ({user?.email})
          </p>
        </div>
        <button
          type="button"
          onClick={loadDashboardData}
          className="btn btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '28px'
        }}
      >
        <div className="card" style={{ padding: '20px', borderLeft: '4px solid #3b82f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Applications</span>
            <Users size={20} color="#3b82f6" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '8px' }}>{stats.total}</div>
        </div>

        <div className="card" style={{ padding: '20px', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Pending Review</span>
            <Clock size={20} color="#f59e0b" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '8px' }}>{stats.pending}</div>
        </div>

        <div className="card" style={{ padding: '20px', borderLeft: '4px solid #10b981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Approved</span>
            <CheckCircle size={20} color="#10b981" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '8px' }}>{stats.approved}</div>
        </div>

        <div className="card" style={{ padding: '20px', borderLeft: '4px solid #ea580c' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Action Required</span>
            <AlertTriangle size={20} color="#ea580c" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '8px' }}>{stats.needsCorrection}</div>
        </div>

        <div className="card" style={{ padding: '20px', borderLeft: '4px solid #ef4444' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Rejected</span>
            <XCircle size={20} color="#ef4444" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '8px' }}>{stats.rejected}</div>
        </div>
      </div>

      {/* Main Grid: Application Queue + Application Review Detail */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedApp ? '1.2fr 1.8fr' : '1fr', gap: '24px' }}>
        {/* Left: Applications Table / Queue */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', marginBottom: '18px' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
              <input
                type="text"
                placeholder="Search applicant or reference ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Filter size={16} color="var(--text-secondary)" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
              >
                <option value="ALL">All Statuses</option>
                <option value="SUBMITTED">Submitted (Pending Review)</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="NEEDS_CORRECTION">Needs Correction</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="DRAFT">Drafts</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }} className="text-muted">
              Loading applications...
            </div>
          ) : filteredApps.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }} className="text-muted">
              No applications match current filters.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '10px 8px' }}>Ref ID</th>
                    <th style={{ padding: '10px 8px' }}>Applicant</th>
                    <th style={{ padding: '10px 8px' }}>Tier</th>
                    <th style={{ padding: '10px 8px' }}>Score</th>
                    <th style={{ padding: '10px 8px' }}>Status</th>
                    <th style={{ padding: '10px 8px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApps.map((app) => {
                    const isSelected = selectedApp?._id === app._id;
                    return (
                      <tr
                        key={app._id}
                        style={{
                          borderBottom: '1px solid #f1f5f9',
                          backgroundColor: isSelected ? 'var(--primary-light)' : 'transparent',
                          cursor: 'pointer'
                        }}
                        onClick={() => handleSelectApplication(app)}
                      >
                        <td style={{ padding: '12px 8px', fontWeight: 600 }}>
                          {app.applicationId || app._id.substring(0, 8)}
                        </td>
                        <td style={{ padding: '12px 8px' }}>
                          <div>{app.fullName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{app.email}</div>
                        </td>
                        <td style={{ padding: '12px 8px', textTransform: 'uppercase', fontSize: '0.8rem' }}>
                          {app.serviceType}
                        </td>
                        <td style={{ padding: '12px 8px' }}>
                          <span
                            style={{
                              fontWeight: 700,
                              color: app.completenessScore === 100 ? 'var(--success)' : 'var(--primary)'
                            }}
                          >
                            {app.completenessScore}%
                          </span>
                        </td>
                        <td style={{ padding: '12px 8px' }}>
                          <StatusBadge status={app.status} size="small" />
                        </td>
                        <td style={{ padding: '12px 8px' }}>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectApplication(app);
                            }}
                            style={{ padding: '4px 8px', fontSize: '0.78rem' }}
                          >
                            <Eye size={13} />
                            Review
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Review Details & Action Panel */}
        {selectedApp && (
          <div className="card" style={{ padding: '24px', position: 'sticky', top: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                  Selected Application
                </span>
                <h2 style={{ fontSize: '1.3rem', margin: '2px 0 0' }}>
                  {selectedApp.fullName}
                </h2>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Ref: {selectedApp.applicationId || selectedApp._id}
                </div>
              </div>
              <StatusBadge status={selectedApp.status} size="medium" />
            </div>

            {/* Applicant Summary */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
                padding: '12px',
                backgroundColor: '#f8fafc',
                borderRadius: '8px',
                fontSize: '0.85rem',
                marginBottom: '18px'
              }}
            >
              <div><strong>Email:</strong> {selectedApp.email}</div>
              <div><strong>Phone:</strong> {selectedApp.phone || 'N/A'}</div>
              <div><strong>Service:</strong> {selectedApp.serviceType}</div>
              <div><strong>Address:</strong> {selectedApp.address || 'N/A'}</div>
            </div>

            {/* Documents Section */}
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontSize: '0.95rem', marginBottom: '10px' }}>
                Uploaded Documents ({selectedApp.documents?.length || 0})
              </h4>
              {(!selectedApp.documents || selectedApp.documents.length === 0) ? (
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>No documents uploaded for this application.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedApp.documents.map((doc) => (
                    <div
                      key={doc._id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '6px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={18} color="var(--primary)" />
                        <div>
                          <strong style={{ fontSize: '0.85rem' }}>{doc.documentType}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {doc.originalName} ({((doc.fileSize || 0) / 1024 / 1024).toFixed(2)} MB)
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadDoc(doc._id)}
                        className="btn btn-secondary"
                        style={{ padding: '4px 10px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Download size={13} />
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Review Notes / Feedback */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Compliance Review Notes / Customer Feedback
              </label>
              <textarea
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Enter feedback for the customer or notes for compliance record..."
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            {actionSuccessMessage && (
              <div
                style={{
                  backgroundColor: '#ecfdf5',
                  color: '#065f46',
                  border: '1px solid #a7f3d0',
                  padding: '10px 14px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  marginBottom: '16px'
                }}
              >
                {actionSuccessMessage}
              </div>
            )}

            {actionErrorMessage && (
              <div
                style={{
                  backgroundColor: '#fef2f2',
                  color: '#991b1b',
                  border: '1px solid #fecaca',
                  padding: '10px 14px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  marginBottom: '16px'
                }}
              >
                {actionErrorMessage}
              </div>
            )}

            {/* Employee Actions */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                disabled={reviewActionLoading || selectedApp.completenessScore < 100}
                onClick={() => handleReviewAction('APPROVE')}
                className="btn btn-primary"
                style={{ flex: 1, backgroundColor: '#059669', borderColor: '#059669', padding: '10px', fontSize: '0.88rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                title={selectedApp.completenessScore < 100 ? 'Cannot approve incomplete application' : 'Approve Application'}
              >
                <Check size={16} />
                Approve
              </button>

              <button
                type="button"
                disabled={reviewActionLoading}
                onClick={() => handleReviewAction('REQUEST_CORRECTION')}
                className="btn btn-secondary"
                style={{ flex: 1, backgroundColor: '#fff7ed', color: '#ea580c', borderColor: '#fed7aa', padding: '10px', fontSize: '0.88rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <AlertTriangle size={16} />
                Request Correction
              </button>

              <button
                type="button"
                disabled={reviewActionLoading}
                onClick={() => handleReviewAction('REJECT')}
                className="btn btn-secondary"
                style={{ flex: 1, backgroundColor: '#fef2f2', color: '#dc2626', borderColor: '#fecaca', padding: '10px', fontSize: '0.88rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <XCircle size={16} />
                Reject
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default EmployeeDashboard;

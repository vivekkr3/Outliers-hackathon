import React from 'react';
import { CheckCircle, AlertCircle, Sparkles, Save, Clock } from 'lucide-react';

function CompletenessCard({
  validation,
  lastSaved,
  saving,
  onSaveDraft,
  showDetailedRequirements = true
}) {
  const { completeness, completed, total, requirements, missing } = validation;

  return (
    <div className="card completeness-card" style={{ marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Application Completeness</h3>
        <span
          style={{
            fontSize: '1.25rem',
            fontWeight: 800,
            color: completeness === 100 ? 'var(--success)' : 'var(--primary)'
          }}
        >
          {completeness}%
        </span>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-label="Application completeness"
        aria-valuenow={completeness}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{
          width: '100%',
          height: '10px',
          backgroundColor: '#e2e8f0',
          borderRadius: '5px',
          overflow: 'hidden',
          marginBottom: '12px'
        }}
      >
        <div
          className="progress-fill"
          style={{
            width: `${completeness}%`,
            height: '100%',
            backgroundColor: completeness === 100 ? 'var(--success)' : 'var(--primary)',
            transition: 'width 0.4s ease'
          }}
        />
      </div>

      <p className="completion-summary" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
        {completed} of {total} mandatory requirements completed
      </p>

      {onSaveDraft && (
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onSaveDraft}
            disabled={saving}
            style={{ fontSize: '0.85rem', padding: '6px 12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Save size={14} />
            {saving ? 'Saving Draft...' : 'Save Draft'}
          </button>
          {lastSaved && (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={12} />
              Saved {new Date(lastSaved).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
      )}

      {showDetailedRequirements && (
        <div className="requirement-list" style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
          <strong style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)', display: 'block', marginBottom: '10px' }}>
            Checklist
          </strong>
          {requirements.map((item) => (
            <div
              key={item.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 0',
                fontSize: '0.9rem',
                borderBottom: '1px solid #f1f5f9'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {item.valid ? (
                  <CheckCircle size={16} className="text-success" style={{ color: 'var(--success)' }} />
                ) : (
                  <AlertCircle size={16} className="text-warning" style={{ color: 'var(--warning)' }} />
                )}
                <span>{item.label}</span>
              </div>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: item.valid ? 'var(--success)' : 'var(--warning)'
                }}
              >
                {item.valid ? 'Done' : 'Pending'}
              </span>
            </div>
          ))}
        </div>
      )}

      {missing.length > 0 && (
        <div
          style={{
            marginTop: '16px',
            padding: '12px',
            backgroundColor: '#fffbeb',
            border: '1px solid #fef3c7',
            borderRadius: '8px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#b45309', fontWeight: 600, fontSize: '0.85rem', marginBottom: '6px' }}>
            <AlertCircle size={16} />
            Missing Requirements:
          </div>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.82rem', color: '#92400e' }}>
            {missing.map((item) => (
              <li key={item.key}>{item.message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default CompletenessCard;

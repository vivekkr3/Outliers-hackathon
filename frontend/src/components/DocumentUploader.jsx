import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle2, X, RefreshCw, AlertCircle, FileCheck, Eye } from 'lucide-react';
import { validateDocument } from '../utils/validation';

function DocumentUploader({
  documentKey,
  label,
  description,
  currentFile,
  uploadedMetadata,
  onFileSelect,
  onUpload,
  onRemove,
  isUploading,
  uploadProgress
}) {
  const [dragOver, setDragOver] = useState(false);
  const [clientError, setClientError] = useState('');
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    const error = validateDocument(file);
    if (error) {
      setClientError(error);
      return;
    }
    setClientError('');
    onFileSelect(documentKey, file);
    if (onUpload) {
      onUpload(documentKey, file);
    }
  };

  const hasFile = !!currentFile || !!uploadedMetadata;
  const fileName = currentFile?.name || uploadedMetadata?.originalName || 'Document uploaded';
  const fileSize = currentFile?.size
    ? `${(currentFile.size / 1024 / 1024).toFixed(2)} MB`
    : uploadedMetadata?.fileSize
    ? `${(uploadedMetadata.fileSize / 1024 / 1024).toFixed(2)} MB`
    : '';

  return (
    <div
      style={{
        border: `2px dashed ${dragOver ? 'var(--primary)' : hasFile ? 'var(--success)' : 'var(--border)'}`,
        borderRadius: 'var(--radius)',
        padding: '20px',
        backgroundColor: dragOver ? 'var(--primary-light)' : hasFile ? '#f0fdf4' : 'var(--surface)',
        transition: 'all 0.2s ease',
        marginBottom: '20px'
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        style={{ display: 'none' }}
        onChange={handleInputChange}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <div>
          <strong style={{ fontSize: '1rem', color: 'var(--text-primary)', display: 'block' }}>
            {label}
          </strong>
          {description && (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{description}</span>
          )}
        </div>
        {hasFile && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              color: 'var(--success)',
              fontSize: '0.8rem',
              fontWeight: 600
            }}
          >
            <CheckCircle2 size={16} />
            {uploadedMetadata ? 'Stored on Cloudinary' : 'Selected'}
          </span>
        )}
      </div>

      {!hasFile ? (
        <div style={{ textAlign: 'center', padding: '24px 12px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: '#f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px',
              color: 'var(--primary)'
            }}
          >
            <Upload size={24} />
          </div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>
            Drag and drop your file here, or{' '}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontWeight: 600,
                padding: 0,
                textDecoration: 'underline'
              }}
            >
              browse
            </button>
          </p>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '6px' }}>
            Accepted formats: PDF, JPG, PNG (Max 5 MB)
          </span>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#ffffff',
            padding: '12px 16px',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            marginTop: '8px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
            <FileText size={28} style={{ color: 'var(--primary)', flexShrink: 0 }} />
            <div style={{ overflow: 'hidden' }}>
              <div
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '300px'
                }}
              >
                {fileName}
              </div>
              {fileSize && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{fileSize}</div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              title="Replace document"
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-secondary"
              style={{ padding: '6px 10px', fontSize: '0.8rem' }}
            >
              <RefreshCw size={14} />
              Replace
            </button>
            <button
              type="button"
              title="Remove document"
              onClick={() => onRemove(documentKey)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--danger)',
                cursor: 'pointer',
                padding: '6px'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      {isUploading && (
        <div style={{ marginTop: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
            <span>Uploading to Cloudinary...</span>
            <span>{uploadProgress || 0}%</span>
          </div>
          <div
            style={{
              height: '6px',
              backgroundColor: '#e2e8f0',
              borderRadius: '3px',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${uploadProgress || 0}%`,
                backgroundColor: 'var(--primary)',
                transition: 'width 0.2s ease'
              }}
            />
          </div>
        </div>
      )}

      {clientError && (
        <div
          style={{
            marginTop: '8px',
            color: 'var(--danger)',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <AlertCircle size={14} />
          {clientError}
        </div>
      )}
    </div>
  );
}

export default DocumentUploader;

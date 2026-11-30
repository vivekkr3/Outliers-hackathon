import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  User,
  FileText,
  ClipboardCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Upload,
  Save,
  Clock,
  Sparkles
} from "lucide-react";

import {
  initialApplication,
  validateApplication,
  getRequiredDocuments,
  validateDocument
} from "../utils/validation";

import DocumentUploader from "../components/DocumentUploader";
import CompletenessCard from "../components/CompletenessCard";
import AIAssistant from "../components/AIAssistant";
import { applicationService } from "../services/applicationService";
import { documentService } from "../services/documentService";
import { useAuth } from "../context/AuthContext";

import "./ApplicationForm.css";

const steps = [
  { title: "Personal Details", icon: User },
  { title: "Documents", icon: FileText },
  { title: "Review & Submit", icon: ClipboardCheck }
];

// Map frontend document keys to backend document types
const DOC_KEY_TO_TYPE = {
  identityProof: "IDENTITY_PROOF",
  addressProof: "ADDRESS_PROOF",
  incomeProof: "INCOME_PROOF"
};

const DOC_TYPE_TO_KEY = {
  IDENTITY_PROOF: "identityProof",
  ADDRESS_PROOF: "addressProof",
  INCOME_PROOF: "incomeProof"
};

function ApplicationForm() {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    ...initialApplication,
    documents: {
      ...initialApplication.documents
    }
  });

  const [step, setStep] = useState(1);
  const [touched, setTouched] = useState({});
  const [fileErrors, setFileErrors] = useState({});
  const [uploadingDocs, setUploadingDocs] = useState({});
  const [uploadProgress, setUploadProgress] = useState({});
  const [serverApp, setServerApp] = useState(null);
  const [uploadedMeta, setUploadedMeta] = useState({});
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedApp, setSubmittedApp] = useState(null);

  const validation = validateApplication(formData);
  const requiredDocuments = getRequiredDocuments(formData.service);

  // If editId is provided or current user has an active draft, load it
  useEffect(() => {
    async function loadDraft() {
      if (editId) {
        try {
          const app = await applicationService.getApplication(editId);
          setServerApp(app);
          const docsMap = { ...initialApplication.documents };
          const metaMap = {};

          if (app.documents && app.documents.length > 0) {
            app.documents.forEach((d) => {
              const k = DOC_TYPE_TO_KEY[d.documentType];
              if (k) {
                docsMap[k] = { isUploaded: true, originalName: d.originalName, ...d };
                metaMap[k] = d;
              }
            });
          }

          setFormData({
            name: app.fullName || "",
            email: app.email || "",
            phone: app.phone || "",
            address: app.address || "",
            service: (app.serviceType || "standard").toLowerCase(),
            documents: docsMap
          });
          setUploadedMeta(metaMap);
        } catch (err) {
          console.error("Failed to load application to edit:", err);
        }
      }
    }
    loadDraft();
  }, [editId]);

  // Handle input changes
  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  // Mark field as visited
  function handleBlur(e) {
    const { name } = e.target;
    setTouched((previous) => ({
      ...previous,
      [name]: true
    }));
  }

  // Return field error
  function getError(name) {
    const requirement = validation.requirements.find((item) => item.key === name);
    if (touched[name] && requirement && !requirement.valid) {
      return requirement.message;
    }
    return "";
  }

  // Save draft to backend
  async function handleSaveDraft() {
    setSaving(true);
    setSubmitError("");
    try {
      const payload = {
        fullName: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        serviceType: (formData.service || "standard").toUpperCase()
      };

      let res;
      if (serverApp?._id) {
        res = await applicationService.updateApplication(serverApp._id, payload);
      } else {
        res = await applicationService.createApplication(payload);
      }

      setServerApp(res);
      setLastSaved(new Date());
      return res;
    } catch (err) {
      setSubmitError(err.message || "Failed to save draft to server.");
      return null;
    } finally {
      setSaving(false);
    }
  }

  // Handle document file selection & real Cloudinary upload
  async function handleDocumentSelect(key, file) {
    if (!file) return;

    const error = validateDocument(file);
    if (error) {
      setFileErrors((prev) => ({ ...prev, [key]: error }));
      return;
    }

    setFileErrors((prev) => ({ ...prev, [key]: "" }));
    setFormData((prev) => ({
      ...prev,
      documents: {
        ...prev.documents,
        [key]: file
      }
    }));

    // If application already exists or can be created as draft, upload to Cloudinary immediately
    try {
      let currentApp = serverApp;
      if (!currentApp?._id) {
        currentApp = await handleSaveDraft();
      }

      if (currentApp?._id) {
        setUploadingDocs((prev) => ({ ...prev, [key]: true }));
        const docType = DOC_KEY_TO_TYPE[key] || "IDENTITY_PROOF";

        const uploadRes = await documentService.uploadDocument(
          currentApp._id,
          docType,
          file,
          (percent) => {
            setUploadProgress((prev) => ({ ...prev, [key]: percent }));
          }
        );

        setUploadedMeta((prev) => ({ ...prev, [key]: uploadRes.document }));
        setFormData((prev) => ({
          ...prev,
          documents: {
            ...prev.documents,
            [key]: { isUploaded: true, originalName: file.name, ...uploadRes.document }
          }
        }));
      }
    } catch (err) {
      console.warn("Cloudinary upload deferred or failed:", err);
      // Even if upload failed, local file is kept for form validation
    } finally {
      setUploadingDocs((prev) => ({ ...prev, [key]: false }));
    }
  }

  // Remove document
  async function removeDocument(key) {
    const meta = uploadedMeta[key];
    if (meta && serverApp?._id) {
      try {
        await documentService.deleteDocument(serverApp._id, meta._id);
      } catch (err) {
        console.warn("Failed to delete document from backend:", err);
      }
    }

    setFormData((previous) => ({
      ...previous,
      documents: {
        ...previous.documents,
        [key]: null
      }
    }));

    setUploadedMeta((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });

    setFileErrors((previous) => ({
      ...previous,
      [key]: ""
    }));
  }

  // Step Navigation
  function nextStep() {
    const currentErrors = validation.missing.filter((item) => item.step === step);

    if (currentErrors.length > 0) {
      const newTouched = {};
      currentErrors.forEach((item) => {
        newTouched[item.key] = true;
      });
      setTouched((previous) => ({
        ...previous,
        ...newTouched
      }));
      return;
    }

    // Auto-save draft when advancing from personal details to documents
    if (step === 1 && !serverApp?._id) {
      handleSaveDraft();
    }

    setStep((previous) => Math.min(previous + 1, 3));
  }

  function previousStep() {
    setStep((previous) => Math.max(previous - 1, 1));
  }

  // Final submission to backend
  async function handleSubmit() {
    if (!validation.canSubmit) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      let currentApp = serverApp;
      if (!currentApp?._id) {
        currentApp = await handleSaveDraft();
      }

      if (!currentApp?._id) {
        throw new Error("Unable to save application draft prior to submission.");
      }

      const res = await applicationService.submitApplication(currentApp._id);
      setSubmittedApp(res.application || currentApp);
    } catch (err) {
      setSubmitError(err.message || "Submission failed. Please check requirements and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // Fill synthetic info for quick testing
  function fillSampleData() {
    setFormData((previous) => ({
      ...previous,
      name: "Alex Sample",
      email: "alex@example.com",
      phone: "9876543210",
      address: "21 Sample Street, Demo City",
      service: "standard"
    }));
  }

  // Reset form
  function resetApplication() {
    setFormData({
      ...initialApplication,
      documents: { ...initialApplication.documents }
    });
    setServerApp(null);
    setUploadedMeta({});
    setStep(1);
    setTouched({});
    setFileErrors({});
    setSubmittedApp(null);
  }

  // Submission success screen
  if (submittedApp) {
    return (
      <main className="submission-success" style={{ maxWidth: '600px', margin: '40px auto' }}>
        <div className="card success-card" style={{ textAlign: 'center', padding: '40px' }}>
          <CheckCircle size={75} className="text-success" style={{ margin: '0 auto 16px', color: 'var(--success)' }} />
          <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Application Submitted!</h1>
          <p style={{ marginBottom: '12px' }}>
            Your application reference ID is:
          </p>
          <div
            style={{
              display: 'inline-block',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary-dark)',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: 800,
              fontSize: '1.2rem',
              letterSpacing: '0.04em',
              marginBottom: '20px'
            }}
          >
            {submittedApp.applicationId || submittedApp._id}
          </div>
          <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '24px' }}>
            All required information and documents have passed deterministic validation. Our compliance team will review your application shortly.
          </p>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(`/status?id=${submittedApp.applicationId || submittedApp._id}`)}
            >
              Track Application Status
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetApplication}
            >
              Start Another Application
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="application-page">
      {/* Page Heading */}
      <div className="application-heading">
        <div>
          <h1>Customer Onboarding Application</h1>
          <p>
            Complete the 3-step application. Real-time deterministic validation and AI assistance ensure first-time completeness.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fillSampleData}
            style={{ fontSize: '0.85rem' }}
          >
            Fill Sample Data
          </button>
        </div>
      </div>

      {submitError && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#fef2f2',
            color: 'var(--danger)',
            border: '1px solid #fecaca',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '0.9rem'
          }}
        >
          <AlertCircle size={18} />
          {submitError}
        </div>
      )}

      {/* Step Indicators */}
      <div className="application-stepper">
        {steps.map((item, index) => {
          const stepNumber = index + 1;
          const Icon = item.icon;
          const isActive = step === stepNumber;
          const isCompleted = step > stepNumber;

          return (
            <div
              key={item.title}
              className={`application-step ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}`}
            >
              <div className="step-icon">
                {isCompleted ? <CheckCircle size={24} /> : <Icon size={24} />}
              </div>
              <div>
                <small>Step {stepNumber}</small>
                <strong>{item.title}</strong>
              </div>
            </div>
          );
        })}
      </div>

      {/* Form and Sidebar Layout */}
      <div className="application-layout">
        {/* Form Body */}
        <div className="card application-card">
          {/* Step 1: Personal Details */}
          {step === 1 && (
            <>
              <h2>1. Personal Details</h2>
              <p className="form-description">
                Please enter your personal contact information and choose your service tier.
              </p>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Alex Sample"
                    className={getError("name") ? "input-error" : ""}
                  />
                  {getError("name") && (
                    <span className="error-text">
                      <AlertCircle size={14} />
                      {getError("name")}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="alex@example.com"
                    className={getError("email") ? "input-error" : ""}
                  />
                  {getError("email") && (
                    <span className="error-text">
                      <AlertCircle size={14} />
                      {getError("email")}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number (10 digits) *</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="9876543210"
                    className={getError("phone") ? "input-error" : ""}
                  />
                  {getError("phone") && (
                    <span className="error-text">
                      <AlertCircle size={14} />
                      {getError("phone")}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="service">Service Type *</label>
                  <select
                    id="service"
                    name="service"
                    value={formData.service}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={getError("service") ? "input-error" : ""}
                  >
                    <option value="">Select Service Tier</option>
                    <option value="standard">Standard (ID + Address Proof)</option>
                    <option value="premium">Premium (ID + Address + Income Proof)</option>
                  </select>
                  {getError("service") && (
                    <span className="error-text">
                      <AlertCircle size={14} />
                      {getError("service")}
                    </span>
                  )}
                </div>

                <div className="form-group full-width">
                  <label htmlFor="address">Residential Address *</label>
                  <textarea
                    id="address"
                    name="address"
                    rows={3}
                    value={formData.address}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="21 Sample Street, Demo City, Postal Code"
                    className={getError("address") ? "input-error" : ""}
                  />
                  {getError("address") && (
                    <span className="error-text">
                      <AlertCircle size={14} />
                      {getError("address")}
                    </span>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Step 2: Document Uploads */}
          {step === 2 && (
            <>
              <h2>2. Required Documents</h2>
              <p className="form-description">
                Upload your compliance documents. Standard accounts require Identity and Address proofs; Premium accounts also require Income proof. Documents are securely stored in authenticated Cloudinary storage.
              </p>

              {requiredDocuments.map((doc) => {
                const currentDocFile = formData.documents[doc.key];
                const meta = uploadedMeta[doc.key];
                const isUploading = !!uploadingDocs[doc.key];
                const progress = uploadProgress[doc.key];

                return (
                  <DocumentUploader
                    key={doc.key}
                    documentKey={doc.key}
                    label={doc.label}
                    description={`Upload clear PDF, JPG or PNG of your ${doc.label.toLowerCase()} (Max 5 MB)`}
                    currentFile={currentDocFile}
                    uploadedMetadata={meta}
                    onFileSelect={handleDocumentSelect}
                    onRemove={removeDocument}
                    isUploading={isUploading}
                    uploadProgress={progress}
                  />
                );
              })}
            </>
          )}

          {/* Step 3: Review & Submit */}
          {step === 3 && (
            <>
              <h2>3. Review & Submit</h2>
              <p className="form-description">
                Verify all information before submitting your application for compliance review.
              </p>

              <div className="review-summary" style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: '12px' }}>Applicant Details</h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '12px',
                    backgroundColor: '#f8fafc',
                    padding: '16px',
                    borderRadius: '8px',
                    fontSize: '0.9rem'
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Full Name</span>
                    <div><strong>{formData.name}</strong></div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Email</span>
                    <div><strong>{formData.email}</strong></div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Phone</span>
                    <div><strong>{formData.phone}</strong></div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Service Tier</span>
                    <div style={{ textTransform: 'uppercase' }}><strong>{formData.service}</strong></div>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Address</span>
                    <div><strong>{formData.address}</strong></div>
                  </div>
                </div>
              </div>

              <h3 style={{ fontSize: '1.05rem', marginBottom: '12px' }}>Attached Documents</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                {requiredDocuments.map((doc) => {
                  const docFile = formData.documents[doc.key];
                  const isPresent = !!docFile;

                  return (
                    <div
                      key={doc.key}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 16px',
                        borderRadius: '6px',
                        backgroundColor: isPresent ? '#f0fdf4' : '#fff7ed',
                        border: `1px solid ${isPresent ? '#bbf7d0' : '#ffedd5'}`
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {isPresent ? (
                          <CheckCircle size={18} color="var(--success)" />
                        ) : (
                          <AlertCircle size={18} color="var(--warning)" />
                        )}
                        <strong>{doc.label}</strong>
                      </div>
                      <span style={{ fontSize: '0.85rem', color: isPresent ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>
                        {isPresent ? (docFile.name || docFile.originalName || "Uploaded") : "Missing"}
                      </span>
                    </div>
                  );
                })}
              </div>

              {validation.canSubmit ? (
                <div
                  style={{
                    backgroundColor: '#ecfdf5',
                    color: '#065f46',
                    padding: '14px 18px',
                    borderRadius: '8px',
                    border: '1px solid #a7f3d0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '20px'
                  }}
                >
                  <CheckCircle size={22} color="#059669" />
                  <div>
                    <strong>Application is 100% complete and valid!</strong>
                    <div style={{ fontSize: '0.85rem' }}>
                      Ready for employee review. Click Submit below to finalize.
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    backgroundColor: '#fffbeb',
                    color: '#92400e',
                    padding: '14px 18px',
                    borderRadius: '8px',
                    border: '1px solid #fef3c7',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '20px'
                  }}
                >
                  <AlertCircle size={22} color="#d97706" />
                  <div>
                    <strong>Application cannot be submitted yet.</strong>
                    <div style={{ fontSize: '0.85rem' }}>
                      Please resolve missing fields or documents before submitting. You may save your progress as a draft.
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Form Actions */}
          <div className="application-actions" style={{ marginTop: '30px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={previousStep}
              disabled={step === 1}
            >
              <ArrowLeft size={18} />
              Previous
            </button>

            {step < 3 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={nextStep}
              >
                Continue
                <ArrowRight size={18} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                disabled={!validation.canSubmit || submitting}
                onClick={handleSubmit}
              >
                {submitting ? "Submitting..." : "Submit Application"}
                <CheckCircle size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Sidebar: Completeness + AI Assistant */}
        <aside className="application-sidebar">
          {/* AI Assistant */}
          <AIAssistant
            validation={validation}
            serviceType={formData.service}
            applicationId={serverApp?._id}
          />

          {/* Completeness Card */}
          <CompletenessCard
            validation={validation}
            lastSaved={lastSaved}
            saving={saving}
            onSaveDraft={handleSaveDraft}
          />
        </aside>
      </div>
    </main>
  );
}

export default ApplicationForm;


import { useState } from "react";

import {
  User,
  FileText,
  ClipboardCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Upload
} from "lucide-react";

import {
  initialApplication,
  validateApplication,
  getRequiredDocuments,
  validateDocument
} from "../utils/validation";

import "./ApplicationForm.css";

const steps = [
  {
    title: "Personal Details",
    icon: User
  },
  {
    title: "Documents",
    icon: FileText
  },
  {
    title: "Review & Submit",
    icon: ClipboardCheck
  }
];

function ApplicationForm() {

  const [formData, setFormData] = useState({
    ...initialApplication,
    documents: {
      ...initialApplication.documents
    }
  });

  const [step, setStep] = useState(1);

  const [touched, setTouched] = useState({});

  const [fileErrors, setFileErrors] = useState({});

  const [submitted, setSubmitted] = useState(false);

  const validation = validateApplication(formData);

  const requiredDocuments = getRequiredDocuments(
    formData.service
  );

  // Handle input changes

  function handleChange(e) {

    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

  }

  // Mark a field as visited

  function handleBlur(e) {

    const { name } = e.target;

    setTouched((previous) => ({
      ...previous,
      [name]: true
    }));

  }

  // Return error message for a field

  function getError(name) {

    const requirement = validation.requirements.find(
      (item) => item.key === name
    );

    if (touched[name] && requirement && !requirement.valid) {
      return requirement.message;
    }

    return "";

  }

  // Handle document selection

  function handleDocumentUpload(key, file) {

    if (!file) return;

    const error = validateDocument(file);

    setFileErrors((previous) => ({
      ...previous,
      [key]: error
    }));

    setFormData((previous) => ({
      ...previous,
      documents: {
        ...previous.documents,
        [key]: error ? null : file
      }
    }));

  }

  // Remove selected document

  function removeDocument(key) {

    setFormData((previous) => ({
      ...previous,
      documents: {
        ...previous.documents,
        [key]: null
      }
    }));

    setFileErrors((previous) => ({
      ...previous,
      [key]: ""
    }));

  }

  // Move to next step

  function nextStep() {

    const currentErrors = validation.missing.filter(
      (item) => item.step === step
    );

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

    setStep((previous) => Math.min(previous + 1, 3));

  }

  // Move to previous step

  function previousStep() {

    setStep((previous) => Math.max(previous - 1, 1));

  }

  // Handle simulated submission

  function handleSubmit() {

    if (!validation.canSubmit) return;

    setSubmitted(true);

  }

  // Fill synthetic information for demonstration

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
      documents: {
        ...initialApplication.documents
      }
    });

    setStep(1);
    setTouched({});
    setFileErrors({});
    setSubmitted(false);

  }

  // Submission success screen

  if (submitted) {

    return (
      <main className="submission-success">

        <div className="card success-card">

          <CheckCircle
            size={75}
            className="text-success"
          />

          <h1>Application Submitted!</h1>

          <p>
            All required information has passed
            frontend validation.
          </p>

          <p className="text-muted">
            This is a simulated submission.
            Backend integration is pending.
          </p>

          <button
            className="btn btn-primary"
            onClick={resetApplication}
          >
            Start Another Application
          </button>

        </div>

      </main>
    );

  }

  return (

    <main className="application-page">

      {/* Page Heading */}

      <div className="application-heading">

        <div>
          <h1>Customer Application</h1>

          <p>
            Complete all required information
            before submitting your application.
          </p>
        </div>

        {step === 1 && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fillSampleData}
          >
            Fill Sample Data
          </button>
        )}

      </div>

      {/* Step Navigation */}

      <div className="application-stepper">

        {steps.map((item, index) => {

          const Icon = item.icon;
          const stepNumber = index + 1;

          return (

            <div
              key={item.title}
              className={`application-step ${
                step === stepNumber ? "active" : ""
              } ${
                step > stepNumber ? "completed" : ""
              }`}
            >

              <div className="step-icon">

                {step > stepNumber ? (
                  <CheckCircle size={23} />
                ) : (
                  <Icon size={23} />
                )}

              </div>

              <div>

                <small>Step {stepNumber}</small>

                <strong>{item.title}</strong>

              </div>

            </div>

          );

        })}

      </div>

      <div className="application-layout">

        {/* Main Form */}

        <div className="card application-card">

          {/* STEP 1 */}

          {step === 1 && (

            <>

              <h2>Personal Information</h2>

              <p className="form-description">
                Enter your customer details.
                All fields are mandatory.
              </p>

              <div className="form-group">

                <label htmlFor="name">
                  Full Name *
                </label>

                <input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter full name"
                  className={getError("name") ? "error" : ""}
                />

                {getError("name") && (
                  <span className="error-message">
                    {getError("name")}
                  </span>
                )}

              </div>

              <div className="grid-two">

                <div className="form-group">

                  <label htmlFor="email">
                    Email Address *
                  </label>

                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="example@email.com"
                    className={getError("email") ? "error" : ""}
                  />

                  {getError("email") && (
                    <span className="error-message">
                      {getError("email")}
                    </span>
                  )}

                </div>

                <div className="form-group">

                  <label htmlFor="phone">
                    Phone Number *
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="10-digit phone number"
                    className={getError("phone") ? "error" : ""}
                  />

                  {getError("phone") && (
                    <span className="error-message">
                      {getError("phone")}
                    </span>
                  )}

                </div>

              </div>

              <div className="form-group">

                <label htmlFor="address">
                  Residential Address *
                </label>

                <textarea
                  id="address"
                  name="address"
                  rows={4}
                  value={formData.address}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter residential address"
                  className={getError("address") ? "error" : ""}
                />

                {getError("address") && (
                  <span className="error-message">
                    {getError("address")}
                  </span>
                )}

              </div>

              <div className="form-group">

                <label htmlFor="service">
                  Service Type *
                </label>

                <select
                  id="service"
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={getError("service") ? "error" : ""}
                >

                  <option value="">
                    Select a service
                  </option>

                  <option value="standard">
                    Standard Service
                  </option>

                  <option value="premium">
                    Premium Service
                  </option>

                </select>

                {getError("service") && (
                  <span className="error-message">
                    {getError("service")}
                  </span>
                )}

              </div>

            </>

          )}

          {/* STEP 2 */}

          {step === 2 && (

            <>

              <h2>Supporting Documents</h2>

              <p className="form-description">
                Select the required synthetic documents
                for your chosen service.
              </p>

              {requiredDocuments.map((document) => (

                <div
                  className="document-box"
                  key={document.key}
                >

                  <div className="document-heading">

                    <FileText size={24} />

                    <strong>
                      {document.label} *
                    </strong>

                  </div>

                  {formData.documents[document.key] ? (

                    <div className="uploaded-document">

                      <CheckCircle size={22} />

                      <span>
                        {formData.documents[document.key].name}
                      </span>

                      <button
                        type="button"
                        className="remove-button"
                        onClick={() =>
                          removeDocument(document.key)
                        }
                      >
                        Remove
                      </button>

                    </div>

                  ) : (

                    <label className="upload-area">

                      <Upload size={30} />

                      <strong>
                        Click to select document
                      </strong>

                      <small>
                        PDF, JPG or PNG — Maximum 5 MB
                      </small>

                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        aria-label={`Upload ${document.label}`}
                        onChange={(e) =>
                          handleDocumentUpload(
                            document.key,
                            e.target.files[0]
                          )
                        }
                      />

                    </label>

                  )}

                  {(fileErrors[document.key] ||
                    getError(document.key)) && (

                    <p className="error-message">

                      {fileErrors[document.key] ||
                        getError(document.key)}

                    </p>

                  )}

                </div>

              ))}

            </>

          )}

          {/* STEP 3 */}

          {step === 3 && (

            <>

              <h2>Review Your Application</h2>

              <p className="form-description">
                Verify your information before submission.
              </p>

              <div className="review-details">

                <div>
                  <span>Full Name</span>
                  <strong>{formData.name}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{formData.email}</strong>
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>{formData.phone}</strong>
                </div>

                <div>
                  <span>Residential Address</span>
                  <strong>{formData.address}</strong>
                </div>

                <div>
                  <span>Service Type</span>
                  <strong>{formData.service}</strong>
                </div>

              </div>

              <h3>Selected Documents</h3>

              {requiredDocuments.map((document) => (

                <div
                  className="review-document"
                  key={document.key}
                >

                  <CheckCircle
                    size={20}
                    className="text-success"
                  />

                  <span>{document.label}</span>

                  <strong>
                    {formData.documents[document.key]?.name ||
                      "Missing"}
                  </strong>

                </div>

              ))}

              {validation.canSubmit && (

                <div className="ready-message">

                  <CheckCircle size={24} />

                  All required information has
                  passed validation.

                </div>

              )}

            </>

          )}

          {/* Form Buttons */}

          <div className="application-actions">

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
                disabled={!validation.canSubmit}
                onClick={handleSubmit}
              >
                Submit Application
                <CheckCircle size={18} />
              </button>

            )}

          </div>

        </div>

        {/* Completeness Sidebar */}

        <aside className="application-sidebar">

          <div className="card completeness-card">

            <h3>Application Completeness</h3>

            <div className="completeness-value">

              {validation.completeness}%

            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-label="Application completeness"
              aria-valuenow={validation.completeness}
              aria-valuemin={0}
              aria-valuemax={100}
            >

              <div
                className="progress-fill"
                style={{
                  width: `${validation.completeness}%`
                }}
              />

            </div>

            <p className="completion-summary">

              {validation.completed} of{" "}
              {validation.total} requirements completed

            </p>

            <div className="requirement-list">

              {validation.requirements.map((item) => (

                <div
                  className="requirement-item"
                  key={item.key}
                >

                  {item.valid ? (

                    <CheckCircle
                      size={19}
                      className="text-success"
                    />

                  ) : (

                    <AlertCircle
                      size={19}
                      className="text-warning"
                    />

                  )}

                  <span>{item.label}</span>

                  <span
                    className={
                      item.valid
                        ? "text-success"
                        : "text-warning"
                    }
                  >
                    {item.valid ? "Done" : "Pending"}
                  </span>

                </div>

              ))}

            </div>

          </div>

          {/* Outstanding Requirements */}

          <div className="card missing-card">

            <h3>
              <AlertCircle size={20} />
              Outstanding Requirements
            </h3>

            {validation.missing.length > 0 ? (

              validation.missing.map((item) => (

                <div
                  className="missing-item"
                  key={item.key}
                >
                  {item.message}
                </div>

              ))

            ) : (

              <p className="text-success">
                All requirements are satisfied.
              </p>

            )}

          </div>

        </aside>

      </div>

    </main>

  );

}

export default ApplicationForm;

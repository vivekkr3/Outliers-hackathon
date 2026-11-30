
import { Link } from "react-router-dom";
import "./Home.css";

import {
  ArrowRight,
  CheckCircle,
  AlertCircle,
  FileCheck,
  Sparkles,
  ClipboardList,
  ShieldCheck
} from "lucide-react";

function Home() {

  const features = [
    {
      icon: <FileCheck size={30} />,
      title: "Smart Validation",
      description:
        "Identify missing and incorrect information before submitting your application."
    },
    {
      icon: <Sparkles size={30} />,
      title: "AI-Powered Guidance",
      description:
        "Get contextual assistance to understand and complete application requirements."
    },
    {
      icon: <ClipboardList size={30} />,
      title: "Application Tracking",
      description:
        "Monitor your application status and respond to correction requests."
    },
    {
      icon: <ShieldCheck size={30} />,
      title: "Human Review",
      description:
        "Final application decisions remain under the control of authorized employees."
    }
  ];

  const requirements = [
    { name: "Personal information", completed: true },
    { name: "Service selection", completed: true },
    { name: "Identity document", completed: true },
    { name: "Address proof", completed: false }
  ];

  const steps = [
    {
      title: "Fill your details",
      description: "Provide the required customer information."
    },
    {
      title: "Validate application",
      description: "Identify missing information and documents."
    },
    {
      title: "Get smart guidance",
      description: "Understand and correct application issues."
    },
    {
      title: "Submit for review",
      description: "Send your completed application for employee review."
    }
  ];

  return (
    <main className="home-page">

      {/* Hero Section */}

      <section className="hero">

        <div className="hero-content">

          <span className="hero-tag">
            <Sparkles size={16} />
            Intelligent Customer Onboarding
          </span>

          <h1>
            Get it right.
            <br />
            <span>The first time.</span>
          </h1>

          <p>
            Complete your customer onboarding application
            with smart validation, personalized guidance,
            and a seamless digital experience.
          </p>

          <div className="hero-actions">

            <Link to="/apply" className="btn btn-primary">
              Start Application
              <ArrowRight size={18} />
            </Link>

            <Link to="/status" className="btn btn-secondary">
              Track Application
            </Link>

          </div>

          <div className="hero-benefits">
            <span>
              <CheckCircle size={16} />
              Real-time validation
            </span>

            <span>
              <CheckCircle size={16} />
              Guided application
            </span>

            <span>
              <CheckCircle size={16} />
              Human review
            </span>
          </div>

        </div>

        {/* Application Preview */}

        <div className="application-preview card">

          <span className="preview-label">
            APPLICATION PREVIEW
          </span>

          <h2>Application Completeness</h2>

          <div className="preview-score">
            <strong>75%</strong>
            <span>3 of 4 requirements completed</span>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: "75%" }}
            />
          </div>

          <div className="requirement-list">

            {requirements.map((item) => (
              <div
                className="requirement-item"
                key={item.name}
              >

                {item.completed ? (
                  <CheckCircle
                    size={20}
                    className="text-success"
                  />
                ) : (
                  <AlertCircle
                    size={20}
                    className="text-warning"
                  />
                )}

                <span>{item.name}</span>

                <span
                  className={
                    item.completed
                      ? "text-success"
                      : "text-warning"
                  }
                >
                  {item.completed ? "Complete" : "Missing"}
                </span>

              </div>
            ))}

          </div>

          <div className="preview-guidance">

            <Sparkles size={20} />

            <div>
              <strong>Example smart guidance</strong>

              <p>
                Your address proof is missing.
                Add the required document before submitting.
              </p>
            </div>

          </div>

          <small className="text-muted">
            Illustrative application using synthetic data.
          </small>

        </div>

      </section>

      {/* Features Section */}

      <section className="features-section">

        <div className="section-heading">
          <span>WHY ONBOARDIQ?</span>

          <h2>A smarter onboarding experience</h2>

          <p>
            Designed to prevent incomplete applications
            and reduce unnecessary correction requests.
          </p>
        </div>

        <div className="features-grid">

          {features.map((feature) => (

            <div className="feature-card card" key={feature.title}>

              <div className="feature-icon">
                {feature.icon}
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

            </div>

          ))}

        </div>

      </section>

      {/* How It Works Section */}

      <section className="process-section">

        <div className="section-heading">
          <span>HOW IT WORKS</span>
          <h2>Complete your application in four steps</h2>
        </div>

        <div className="process-grid">

          {steps.map((step, index) => (

            <div className="process-card" key={step.title}>

              <div className="step-number">
                {index + 1}
              </div>

              <h3>{step.title}</h3>

              <p>{step.description}</p>

            </div>

          ))}

        </div>

      </section>

      {/* Call To Action */}

      <section className="home-cta">

        <h2>Ready to get started?</h2>

        <p>
          Submit your application with confidence.
        </p>

        <Link to="/apply" className="btn btn-primary">
          Start Your Application
          <ArrowRight size={18} />
        </Link>

      </section>

      <footer className="home-footer">

        <strong>OnboardIQ</strong>

        <p>
          Intelligent Customer Onboarding | Hackathon Prototype
        </p>

      </footer>

    </main>
  );
}

export default Home;

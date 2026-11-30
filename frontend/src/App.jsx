
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink
} from "react-router-dom";

import { ShieldCheck } from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar">
      <NavLink to="/" className="logo">
        <ShieldCheck size={30} />
        <span>OnboardIQ</span>
      </NavLink>

      <div className="nav-links">
        <NavLink to="/" end>
          Home
        </NavLink>

        <NavLink to="/apply">
          Apply Now
        </NavLink>

        <NavLink to="/status">
          Track Application
        </NavLink>

        <NavLink to="/admin">
          Employee Portal
        </NavLink>
      </div>
    </nav>
  );
}

function Home() {
  return (
    <main>
      <h1>Welcome to OnboardIQ</h1>

      <p>
        Complete your customer onboarding application
        with intelligent guidance.
      </p>

      <NavLink to="/apply">
        Start Application
      </NavLink>
    </main>
  );
}

function ApplicationForm() {
  return (
    <main>
      <h1>Customer Application</h1>
      <p>Complete your onboarding details.</p>
    </main>
  );
}

function ApplicationStatus() {
  return (
    <main>
      <h1>Track Your Application</h1>
      <p>Check your application status.</p>
    </main>
  );
}

function EmployeeDashboard() {
  return (
    <main>
      <h1>Employee Dashboard</h1>
      <p>Review customer applications.</p>
    </main>
  );
}

function NotFound() {
  return (
    <main>
      <h1>404 - Page Not Found</h1>
      <NavLink to="/">Return to Home</NavLink>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/apply"
          element={<ApplicationForm />}
        />

        <Route
          path="/status"
          element={<ApplicationStatus />}
        />

        <Route
          path="/admin"
          element={<EmployeeDashboard />}
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

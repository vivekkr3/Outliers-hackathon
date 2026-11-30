
import { NavLink } from "react-router-dom";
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

export default Navbar;

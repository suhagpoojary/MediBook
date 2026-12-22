import { NavLink, Outlet } from "react-router-dom";
import "../style/PatientLayout.css";

function PatientLayout() {
  return (
    <div className="patient-layout">

      <aside className="patient-sidebar">
        <h2 className="sidebar-logo">MediBook</h2>

        <nav className="sidebar-nav">
          <NavLink to="/patient" end>
            Dashboard
          </NavLink>

          <NavLink to="/patient/appointments">
            My Appointments
          </NavLink>

          <NavLink to="/patient/profile">
            My Profile
          </NavLink>
        </nav>
      </aside>

      <main className="patient-main">
        <Outlet />
      </main>

    </div>
  );
}

export default PatientLayout;
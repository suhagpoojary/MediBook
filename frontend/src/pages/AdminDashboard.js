import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../style/AdminDashboard.css";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get("/admin/dashboard-stats");
        setStats(response.data);
      } catch (error) {
        console.error("Dashboard error:", error);
        setError("Unable to load dashboard statistics.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return <p>Loading dashboard...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      <p>Welcome to MediBook Administration.</p>

      <div className="admin-navigation">
        <button onClick={() => navigate("/admin")}>Dashboard</button>

        <button onClick={() => navigate("/admin/doctors")}>
          Manage Doctors
        </button>
        <button onClick={() => navigate("/admin/patients")}>
          Manage Patients
        </button>
        <button onClick={() => navigate("/admin/appointments")}>
          Manage Appointments
        </button>
        <button onClick={() => navigate("/admin/profile")}>My Profile</button>
      </div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <h3>Total Patients</h3>
          <h2>{stats.total_patients}</h2>
        </div>

        <div className="admin-stat-card">
          <h3>Total Doctors</h3>
          <h2>{stats.total_doctors}</h2>
        </div>

        <div className="admin-stat-card">
          <h3>Total Appointments</h3>
          <h2>{stats.total_appointments}</h2>
        </div>

        <div className="admin-stat-card">
          <h3>Pending Appointments</h3>
          <h2>{stats.pending_appointments}</h2>
        </div>

        <div className="admin-stat-card">
          <h3>Approved Appointments</h3>
          <h2>{stats.approved_appointments}</h2>
        </div>

        <div className="admin-stat-card">
          <h3>Cancelled Appointments</h3>
          <h2>{stats.cancelled_appointments}</h2>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

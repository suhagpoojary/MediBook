import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../style/DoctorDashboard.css";
import { useNavigate } from "react-router-dom";

function DoctorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get("/appointments/doctor-appointments");

        setAppointments(response.data);
      } catch (error) {
        console.error("Error fetching appointments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const totalAppointments = appointments.length;

  const pendingRequests = appointments.filter(
    (appointment) => appointment.status === "pending",
  ).length;

  const approvedAppointments = appointments.filter(
    (appointment) => appointment.status === "approved",
  ).length;

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  return (
    <div className="doctor-dashboard">
      <div className="dashboard-header">
        <h1>Doctor Dashboard</h1>
        <p>Welcome, Dr. {user?.full_name?.replace(/^Dr\.?\s*/i, "")}</p>
      </div>
      <div className="doctor-navigation">
        <button onClick={() => navigate("/doctor")}>Dashboard</button>

        <button onClick={() => navigate("/doctor/availability")}>
          Manage Availability
        </button>
        <button onClick={() => navigate("/doctor/profile")}>
          Manage Doctor Profile
        </button>

        <button onClick={() => navigate("/doctor/my-profile")}>
          My Profile
        </button>
        <button onClick={() => navigate("/doctor/appointments")}>
          My Appointments
        </button>
      </div>

      <div className="dashboard-cards">
        <div className="dashboard-card">
          <h3>Total Appointments</h3>
          <h2>{totalAppointments}</h2>
        </div>

        <div className="dashboard-card">
          <h3>Pending Requests</h3>
          <h2>{pendingRequests}</h2>
        </div>

        <div className="dashboard-card">
          <h3>Approved Appointments</h3>
          <h2>{approvedAppointments}</h2>
        </div>
      </div>
    </div>
  );
}

export default DoctorDashboard;

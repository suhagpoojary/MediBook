import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../style/AppointmentManagement.css";
import api from "../services/api";

function AppointmentManagement() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await api.get("/admin/appointments");
      setAppointments(response.data);
    } catch (error) {
      setError("Failed to load appointments.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="appointment-management">
      <h2>Appointment Management</h2>

      <button onClick={() => navigate("/admin")}>
        Back to Dashboard
      </button>

      {loading && <p>Loading appointments...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Patient ID</th>
              <th>Doctor ID</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Reason</th>
            </tr>
          </thead>

          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.id}>
                <td>{appointment.id}</td>
                <td>{appointment.patient_id}</td>
                <td>{appointment.doctor_id}</td>
                <td>{appointment.appointment_date}</td>
                <td>{appointment.appointment_time}</td>
                <td>{appointment.status}</td>
                <td>{appointment.reason || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AppointmentManagement;
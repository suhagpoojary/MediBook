import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../style/DoctorAppointments.css";

function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await api.get("/appointments/doctor-appointments");

      setAppointments(response.data);
    } catch (error) {
      setError("Failed to load appointments.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (appointmentId, newStatus) => {
    try {
      await api.patch(`/appointments/${appointmentId}/status`, {
        new_status: newStatus,
      });

      await fetchAppointments();
    } catch (error) {
      console.error(
        "FULL BACKEND ERROR:",
        JSON.stringify(error.response?.data, null, 2),
      );

      setError("Failed to update appointment.");
    }
  };

  return (
    <div className="doctor-appointments">
      <h2>My Appointments</h2>

      <button onClick={() => navigate("/doctor")}>Back to Dashboard</button>

      {loading && <p>Loading appointments...</p>}
      {error && <p>{error}</p>}

      {!loading && (
        <table>
          <thead>
            <tr>
              <th>Patient Name</th>
              <th>Date</th>
              <th>Time</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.id}>
                <td>{appointment.patient_name}</td>
                <td>{appointment.appointment_date}</td>
                <td>{appointment.appointment_time}</td>
                <td>{appointment.reason || "—"}</td>
                <td>{appointment.status}</td>

                <td>
                  {appointment.status === "pending" && (
                    <>
                      <button
                        onClick={() => updateStatus(appointment.id, "approved")}
                      >
                        Approve
                      </button>

                      <button
                        onClick={() => updateStatus(appointment.id, "rejected")}
                      >
                        Reject
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default DoctorAppointments;

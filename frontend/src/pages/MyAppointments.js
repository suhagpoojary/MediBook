import { useState, useEffect } from "react";
import api from "../services/api";
import "../style/MyAppointment.css";

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  // Fetch patient appointments
  const fetchAppointments = async () => {
    try {
      const response = await api.get("/appointments/my-appointments");
      setAppointments(response.data);
    } catch (error) {
      console.error("Appointment error:", error);
      setError("Unable to load appointments.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Cancel appointment
  const handleCancel = async (appointmentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?",
    );

    if (!confirmed) return;

    try {
      setCancellingId(appointmentId);
      setError("");
      setSuccess("");

      await api.patch(`/appointments/${appointmentId}/cancel`);

      setSuccess("Appointment cancelled successfully.");

      await fetchAppointments();
    } catch (error) {
      console.error("Cancellation error:", error);
      setError(error.response?.data?.detail || "Unable to cancel appointment.");
    } finally {
      setCancellingId(null);
    }
  };

  if (isLoading) return <p>Loading appointments...</p>;

  return (
    <div className="my-appointments">
      <h1>My Appointments</h1>

      <p>Total appointments: {appointments.length}</p>

      {success && <p>{success}</p>}

      {error && <p>{error}</p>}

      {appointments.length === 0 ? (
        <p>You haven't booked any appointments yet.</p>
      ) : (
        <div className="appointment-list">
          {appointments.map((appointment) => (
            <div className="appointment-card" key={appointment.id}>
              <h3>Dr. {appointment.doctor_name?.replace(/^Dr\.?\s*/i, "")}</h3>

              <p>
                <strong>Specialization:</strong> {appointment.specialization}
              </p>

              <p>
                <strong>Date:</strong> {appointment.appointment_date}
              </p>

              <p>
                <strong>Time:</strong> {appointment.appointment_time}
              </p>

              <p>
                <strong>Reason:</strong> {appointment.reason || "Not specified"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span className={`status-badge ${appointment.status}`}>
                  {appointment.status}
                </span>
              </p>

              {["pending", "approved"].includes(appointment.status) && (
                <button
                  onClick={() => handleCancel(appointment.id)}
                  disabled={cancellingId === appointment.id}
                >
                  {cancellingId === appointment.id
                    ? "Cancelling..."
                    : "Cancel Appointment"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyAppointments;

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import "../style/DoctorAvailability.css";

function DoctorAvailability() {
  const { doctorId } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const [reason, setReason] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isBooking, setIsBooking] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch doctor details and available slots
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError("");

        const [doctorResponse, availabilityResponse] =
          await Promise.all([
            api.get(`/doctors/${doctorId}`),
            api.get(`/appointments/availability/${doctorId}`),
          ]);

        setDoctor(doctorResponse.data);
        setSlots(availabilityResponse.data);

      } catch (error) {
        console.error("Error fetching doctor information:", error);

        setError(
          error.response?.data?.detail ||
          "Unable to load doctor information."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [doctorId]);

  // Book appointment
  const handleBooking = async () => {
    if (!selectedSlot) {
      setError("Please select an appointment slot.");
      return;
    }

    try {
      setIsBooking(true);
      setError("");
      setSuccess("");

      const response = await api.post("/appointments/", {
        doctor_id: Number(doctorId),
        appointment_date: selectedSlot.available_date,
        appointment_time: selectedSlot.start_time,
        reason: reason.trim() || null,
      });

      console.log("Appointment booked:", response.data);

      setSuccess("Appointment booked successfully!");

      // Remove the booked slot from the list
      setSlots((previousSlots) =>
        previousSlots.filter(
          (slot) => slot.id !== selectedSlot.id
        )
      );

      setSelectedSlot(null);
      setReason("");

    } catch (error) {
      console.error("Booking error:", error);

      setError(
        error.response?.data?.detail ||
        "Unable to book appointment."
      );

    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return <p>Loading doctor information...</p>;
  }

  return (
    <div className="doctor-availability-container">

      <h1>Doctor Availability</h1>

      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}

      {/* Doctor Profile */}
      {doctor && (
        <div className="doctor-profile-card">

          <h2>Dr. {doctor.full_name}</h2>

          <p>
            <strong>Specialization:</strong>{" "}
            {doctor.specialization}
          </p>

          <p>
            <strong>Qualification:</strong>{" "}
            {doctor.qualification}
          </p>

          <p>
            <strong>Experience:</strong>{" "}
            {doctor.experience} years
          </p>

          <p>
            <strong>Consultation Fee:</strong> ₹
            {doctor.consultation_fee}
          </p>

          {doctor.bio && (
            <p>
              <strong>About:</strong> {doctor.bio}
            </p>
          )}

          <p>
            <strong>Availability:</strong>{" "}
            {doctor.is_available ? "Available" : "Unavailable"}
          </p>

        </div>
      )}

      {/* Available Slots */}
      <h2>Available Slots</h2>

      {slots.length === 0 ? (
        <p>No available appointments.</p>
      ) : (
        slots.map((slot) => (
          <div key={slot.id} className="availability-slot">

            <h3>{slot.available_date}</h3>

            <p>
              {slot.start_time} - {slot.end_time}
            </p>

            <button
              onClick={() => {
                setSelectedSlot(slot);
                setError("");
                setSuccess("");
              }}
            >
              {selectedSlot?.id === slot.id
                ? "Selected"
                : "Select Slot"}
            </button>

          </div>
        ))
      )}

      {/* Appointment Confirmation */}
      {selectedSlot && (
        <div className="appointment-confirmation">

          <h2>Confirm Your Appointment</h2>

          <p>Date: {selectedSlot.available_date}</p>

          <p>Time: {selectedSlot.start_time}</p>

          <div className="reason-field">

            <label htmlFor="reason" className="reason-label">
              Reason for Consultation
              <span>Optional</span>
            </label>

            <textarea
              id="reason"
              className="reason-textarea"
              value={reason}
              onChange={(event) =>
                setReason(event.target.value)
              }
              placeholder="Briefly describe why you want to consult this doctor..."
              rows="4"
              maxLength="500"
            />

            <p className="reason-hint">
              Maximum 500 characters.
            </p>

          </div>

          <button
            onClick={handleBooking}
            disabled={isBooking}
          >
            {isBooking
              ? "Booking..."
              : "Confirm Appointment"}
          </button>

        </div>
      )}

      {success && (
        <button
          onClick={() => navigate("/patient/appointments")}
        >
          View My Appointments
        </button>
      )}

    </div>
  );
}

export default DoctorAvailability;
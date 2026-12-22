import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../style/ManageAvailability.css";

function ManageAvailability() {
  const navigate = useNavigate();

  const [availableDate, setAvailableDate] = useState("");

  const [startHour, setStartHour] = useState("09");
  const [startMinute, setStartMinute] = useState("00");
  const [startPeriod, setStartPeriod] = useState("AM");

  const [endHour, setEndHour] = useState("05");
  const [endMinute, setEndMinute] = useState("00");
  const [endPeriod, setEndPeriod] = useState("PM");

  const [message, setMessage] = useState("");

  // Convert 12-hour time into 24-hour time
  const convertTo24Hour = (hour, minute, period) => {
    let convertedHour = Number(hour);

    if (period === "AM" && convertedHour === 12) {
      convertedHour = 0;
    } else if (period === "PM" && convertedHour !== 12) {
      convertedHour += 12;
    }

    return `${String(convertedHour).padStart(2, "0")}:${minute}:00`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const startTime = convertTo24Hour(
      startHour,
      startMinute,
      startPeriod
    );

    const endTime = convertTo24Hour(
      endHour,
      endMinute,
      endPeriod
    );

    // Convert times into minutes for comparison
    const startMinutes =
      Number(startTime.substring(0, 2)) * 60 +
      Number(startTime.substring(3, 5));

    const endMinutes =
      Number(endTime.substring(0, 2)) * 60 +
      Number(endTime.substring(3, 5));

    if (endMinutes <= startMinutes) {
      setMessage("End time must be after start time.");
      return;
    }

    try {
      const response = await api.post("/appointments/availability", {
        available_date: availableDate,
        start_time: startTime,
        end_time: endTime,
      });

      setMessage("Availability created successfully!");

      setAvailableDate("");

      setStartHour("09");
      setStartMinute("00");
      setStartPeriod("AM");

      setEndHour("05");
      setEndMinute("00");
      setEndPeriod("PM");

      console.log(response.data);
    } catch (error) {
      setMessage(
        error.response?.data?.detail || "Failed to create availability"
      );
    }
  };

  return (
    <div className="manage-availability">

      <div className="availability-header">
        <h1>Manage Availability</h1>
        <p>Create and manage your appointment time slots</p>

        <button
          type="button"
          onClick={() => navigate("/doctor")}
          className="back-dashboard-btn"
        >
          Back to Dashboard
        </button>
      </div>

      <form className="availability-form" onSubmit={handleSubmit}>

        <label>Available Date</label>
        <input
          type="date"
          value={availableDate}
          onChange={(e) => setAvailableDate(e.target.value)}
          required
        />

        <label>Start Time</label>

        <div className="time-selection">
          <select
            value={startHour}
            onChange={(e) => setStartHour(e.target.value)}
          >
            {Array.from({ length: 12 }, (_, i) => {
              const hour = String(i + 1).padStart(2, "0");
              return <option key={hour} value={hour}>{hour}</option>;
            })}
          </select>

          <select
            value={startMinute}
            onChange={(e) => setStartMinute(e.target.value)}
          >
            {["00", "15", "30", "45"].map((minute) => (
              <option key={minute} value={minute}>{minute}</option>
            ))}
          </select>

          <select
            value={startPeriod}
            onChange={(e) => setStartPeriod(e.target.value)}
          >
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
        </div>

        <label>End Time</label>

        <div className="time-selection">
          <select
            value={endHour}
            onChange={(e) => setEndHour(e.target.value)}
          >
            {Array.from({ length: 12 }, (_, i) => {
              const hour = String(i + 1).padStart(2, "0");
              return <option key={hour} value={hour}>{hour}</option>;
            })}
          </select>

          <select
            value={endMinute}
            onChange={(e) => setEndMinute(e.target.value)}
          >
            {["00", "15", "30", "45"].map((minute) => (
              <option key={minute} value={minute}>{minute}</option>
            ))}
          </select>

          <select
            value={endPeriod}
            onChange={(e) => setEndPeriod(e.target.value)}
          >
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
        </div>

        <button type="submit">Add Availability</button>

      </form>

      {message && (
        <p className="availability-message">{message}</p>
      )}

    </div>
  );
}

export default ManageAvailability;
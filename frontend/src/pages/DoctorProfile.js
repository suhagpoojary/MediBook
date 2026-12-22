import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../style/DoctorProfile.css";

function DoctorProfile() {
  const navigate = useNavigate();
  const { refreshDoctorProfile } = useAuth();

  const [formData, setFormData] = useState({
    specialization: "",
    qualification: "",
    experience: "",
    consultation_fee: "",
    bio: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post("/doctors/", {
        specialization: formData.specialization,
        qualification: formData.qualification,
        experience: Number(formData.experience),
        consultation_fee: Number(formData.consultation_fee),
        bio: formData.bio || null,
      });

      setMessage("Doctor profile created successfully!");

      console.log("Doctor Profile:", response.data);

      // Update doctor profile status in AuthContext
      await refreshDoctorProfile();

      setTimeout(() => {
        navigate("/doctor");
      }, 1500);
    } catch (error) {
      setMessage(
        error.response?.data?.detail || "Failed to create doctor profile",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="doctor-profile-container">
      <button
        type="button"
        className="back-dashboard-btn"
        onClick={() => navigate("/doctor")}
      >
        ← Back to Dashboard
      </button>
      <h1>Create Doctor Profile</h1>
      <p>Complete your professional information.</p>

      <form onSubmit={handleSubmit}>
        <label>Specialization</label>
        <input
          type="text"
          name="specialization"
          placeholder="e.g. Cardiology"
          value={formData.specialization}
          onChange={handleChange}
          required
        />

        <label>Qualification</label>
        <input
          type="text"
          name="qualification"
          placeholder="e.g. MBBS, MD"
          value={formData.qualification}
          onChange={handleChange}
          required
        />

        <label>Experience (Years)</label>
        <input
          type="number"
          name="experience"
          min="0"
          placeholder="e.g. 5"
          value={formData.experience}
          onChange={handleChange}
          required
        />

        <label>Consultation Fee (₹)</label>
        <input
          type="number"
          name="consultation_fee"
          min="0.01"
          step="0.01"
          placeholder="e.g. 800"
          value={formData.consultation_fee}
          onChange={handleChange}
          required
        />

        <label>Professional Bio</label>
        <textarea
          name="bio"
          placeholder="Tell patients about your experience and expertise"
          value={formData.bio}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating Profile..." : "Create Profile"}
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default DoctorProfile;

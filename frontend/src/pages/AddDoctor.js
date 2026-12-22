import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../style/AddDoctor.css";

function AddDoctor() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    specialization: "",
    qualification: "",
    experience: "",
    consultation_fee: "",
    bio: ""
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Submit doctor information
  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const doctorData = {
        ...formData,
        experience: Number(formData.experience),
        consultation_fee: Number(formData.consultation_fee)
      };

      await api.post("/admin/doctors", doctorData);

      setSuccess("Doctor registered successfully!");

      setTimeout(() => {
        navigate("/admin/doctors");
      }, 1500);

    } catch (error) {
      console.error("Add doctor error:", error);

      setError(
        error.response?.data?.detail || "Unable to register doctor."
      );

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="add-doctor-page">
      <h1>Add New Doctor</h1>
      <p>Register a new doctor in MediBook.</p>

      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}

      <form onSubmit={handleSubmit}>

        <label>Full Name</label>
        <input
          type="text"
          name="full_name"
          value={formData.full_name}
          onChange={handleChange}
          required
        />

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          minLength="8"
          required
        />

        <label>Specialization</label>
        <input
          type="text"
          name="specialization"
          value={formData.specialization}
          onChange={handleChange}
          required
        />

        <label>Qualification</label>
        <input
          type="text"
          name="qualification"
          value={formData.qualification}
          onChange={handleChange}
          required
        />

        <label>Experience (Years)</label>
        <input
          type="number"
          name="experience"
          value={formData.experience}
          onChange={handleChange}
          min="0"
          required
        />

        <label>Consultation Fee (₹)</label>
        <input
          type="number"
          name="consultation_fee"
          value={formData.consultation_fee}
          onChange={handleChange}
          min="1"
          step="0.01"
          required
        />

        <label>Biography</label>
        <textarea
          name="bio"
          value={formData.bio}
          onChange={handleChange}
        />

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Registering..." : "Register Doctor"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/admin/doctors")}
        >
          Cancel
        </button>

      </form>
    </div>
  );
}

export default AddDoctor;
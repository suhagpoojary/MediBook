import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../style/Profile.css";
import { useNavigate } from "react-router-dom";

function Profile() {
  const { user } = useAuth();

  const [doctorProfile, setDoctorProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!user) {
          setError("User information is unavailable. Please log in again.");
          return;
        }

        if (user.role === "doctor") {
          const response = await api.get("/doctors/me");
          setDoctorProfile(response.data);
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setError("Your doctor profile has not been created yet.");
        } else {
          setError("Unable to load profile. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  if (loading) {
    return <div className="profile-container">Loading profile...</div>;
  }

  if (!user) {
    return <div className="profile-container">Please log in again.</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2>My Profile</h2>
        <button
          className="profile-back-button"
          onClick={() => navigate(`/${user.role}`)}
        >
          ← Back to Dashboard
        </button>

        <div className="profile-section">
          <h3>Account Information</h3>

          <div className="profile-row">
            <span>Full Name</span>
            <strong>{user.full_name}</strong>
          </div>

          <div className="profile-row">
            <span>Email</span>
            <strong>{user.email}</strong>
          </div>

          <div className="profile-row">
            <span>Role</span>
            <strong>{user.role}</strong>
          </div>

          <div className="profile-row">
            <span>Account Status</span>
            <strong>{user.is_active ? "Active" : "Inactive"}</strong>
          </div>
        </div>

        {user.role === "doctor" && doctorProfile && (
          <div className="profile-section">
            <h3>Professional Information</h3>

            <div className="profile-row">
              <span>Specialization</span>
              <strong>{doctorProfile.specialization}</strong>
            </div>

            <div className="profile-row">
              <span>Qualification</span>
              <strong>{doctorProfile.qualification}</strong>
            </div>

            <div className="profile-row">
              <span>Experience</span>
              <strong>{doctorProfile.experience} years</strong>
            </div>

            <div className="profile-row">
              <span>Consultation Fee</span>
              <strong>₹{doctorProfile.consultation_fee}</strong>
            </div>

            <div className="profile-row">
              <span>Biography</span>
              <strong>{doctorProfile.bio || "Not provided"}</strong>
            </div>

            <div className="profile-row">
              <span>Doctor Availability</span>
              <strong>
                {doctorProfile.is_available ? "Available" : "Unavailable"}
              </strong>
            </div>
          </div>
        )}

        {user.role === "doctor" && error && (
          <div className="profile-message">{error}</div>
        )}
      </div>
    </div>
  );
}

export default Profile;

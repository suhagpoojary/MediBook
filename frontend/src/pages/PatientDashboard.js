import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../style/PatientDashboard.css";

function PatientDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // State management
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [selectedSpecialization, setSelectedSpecialization] = useState("");
  const [specializationSearch, setSpecializationSearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const filteredSpecializations = specializations.filter((specialization) =>
    specialization.toLowerCase().includes(specializationSearch.toLowerCase()),
  );

  // Fetch available doctors
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await api.get("/doctors/");
        setDoctors(response.data);
      } catch (error) {
        setError("Unable to load doctors.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  // Fetch specializations dynamically
  useEffect(() => {
    const fetchSpecializations = async () => {
      try {
        const response = await api.get("/doctors/specializations/");
        setSpecializations(response.data);
      } catch (error) {
        console.error("Unable to load specializations:", error);
      }
    };

    fetchSpecializations();
  }, []);

  // Search doctors by specialization
  const handleSearch = async (e) => {
    e.preventDefault();

    console.log("Selected specialization:", selectedSpecialization);

    try {
      setIsLoading(true);
      setError("");

      const response = await api.get("/doctors/search", {
        params: {
          specialization: selectedSpecialization || undefined,
        },
      });

      console.log("Search results:", response.data);

      setDoctors(response.data);
    } catch (error) {
      console.error("Search error:", error.response?.data || error.message);
      setError("Unable to search doctors.");
    } finally {
      setIsLoading(false);
    }
  };

  // Reset search filters
  const handleReset = async () => {
    setSpecializationSearch("");
    setSelectedSpecialization("");
    setShowSuggestions(false);

    setIsLoading(true);
    setError("");

    try {
      const response = await api.get("/doctors/");
      setDoctors(response.data);
    } catch (error) {
      console.error("Reset error:", error);
      setError("Unable to load doctors.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="patient-dashboard">
      <header className="dashboard-header">
        <div>
          <h1>MediBook</h1>
          <p>Patient Dashboard</p>
        </div>

        <div className="profile-menu-container">
          <button
            className="profile-btn"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            {user?.full_name?.charAt(0).toUpperCase()}
          </button>

          {showProfileMenu && (
            <div className="profile-dropdown">
              <p>{user?.full_name}</p>

              <button onClick={logout} className="logout-btn">
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <section className="dashboard-welcome">
        <h2>Welcome, {user?.full_name}!</h2>
        <p>Find doctors and manage your appointments.</p>
      </section>

      <section className="dashboard-section">
        <h2>Available Doctors</h2>

        <form onSubmit={handleSearch} className="doctor-search">
          <div className="autocomplete-container">
            <input
              type="text"
              placeholder="Search by specialization..."
              value={specializationSearch}
              onChange={(e) => {
                setSpecializationSearch(e.target.value);
                setSelectedSpecialization("");
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => {
                setTimeout(() => setShowSuggestions(false), 200);
              }}
            />

            {showSuggestions && specializationSearch && (
              <div className="suggestions-list">
                {filteredSpecializations.length > 0 ? (
                  filteredSpecializations.map((specialization) => (
                    <button
                      type="button"
                      key={specialization}
                      className="suggestion-item"
                      onMouseDown={(e) => {
                        e.preventDefault();

                        setSpecializationSearch(specialization);
                        setSelectedSpecialization(specialization);
                        setShowSuggestions(false);
                      }}
                    >
                      {specialization}
                    </button>
                  ))
                ) : (
                  <p className="no-suggestions">No specialization found</p>
                )}
              </div>
            )}
          </div>

          <button type="submit" className="search-btn">
            Search
          </button>

          <button type="button" className="reset-btn" onClick={handleReset}>
            Reset
          </button>
        </form>

        {isLoading && <p>Loading doctors...</p>}

        {error && <p className="error-message">{error}</p>}

        {!isLoading && doctors.length === 0 && (
          <p>No doctors available currently.</p>
        )}

        <div className="doctor-list">
          {doctors.map((doctor) => (
            <div className="doctor-card" key={doctor.id}>
              <h3>{doctor.specialization}</h3>

              <h3>
                {doctor.full_name.startsWith("Dr.")
                  ? doctor.full_name
                  : `Dr. ${doctor.full_name}`}
              </h3>

              <p>Qualification: {doctor.qualification}</p>

              <p>Experience: {doctor.experience} years</p>

              <p>Consultation Fee: ₹{doctor.consultation_fee}</p>

              <p>{doctor.bio}</p>
              <button
                className="book-appointment-btn"
                onClick={() =>
                  navigate(`/patient/doctors/${doctor.id}/availability`)
                }
              >
                Book Appointment
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default PatientDashboard;

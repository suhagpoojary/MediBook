import { useState, useEffect } from "react";
import api from "../services/api";
import "../style/DoctorManagement.css";
import { useNavigate } from "react-router-dom";

function DoctorManagement() {
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await api.get("/admin/doctors");
        setDoctors(response.data);
      } catch (error) {
        console.error("Doctor loading error:", error);
        setError("Unable to load doctors.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  if (isLoading) {
    return <p>Loading doctors...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  const handleUpdateDoctor = async (e) => {
    e.preventDefault();

    setIsUpdating(true);
    setUpdateMessage("");

    try {
      const updateData = {
        full_name: selectedDoctor.full_name,
        specialization: selectedDoctor.specialization,
        qualification: selectedDoctor.qualification,
        experience: Number(selectedDoctor.experience),
        consultation_fee: Number(selectedDoctor.consultation_fee),
        bio: selectedDoctor.bio,
        is_available: selectedDoctor.is_available,
      };

      const response = await api.patch(
        `/admin/doctors/${selectedDoctor.id}`,
        updateData,
      );

      // Update the doctor in the existing table
      setDoctors((previousDoctors) =>
        previousDoctors.map((doctor) =>
          doctor.id === selectedDoctor.id ? response.data : doctor,
        ),
      );

      setSelectedDoctor(null);
      setUpdateMessage("Doctor details updated successfully!");
    } catch (error) {
      console.error("Update error:", error);

      setUpdateMessage(
        error.response?.data?.detail || "Unable to update doctor.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="doctor-management">
      <h1>Doctor Management</h1>
      <p>Manage registered doctors in MediBook.</p>

      <button className="back-dashboard-btn" onClick={() => navigate("/admin")}>
        Back to DashBoard
      </button>
      <button
        className="add-doctor-btn"
        onClick={() => navigate("/admin/doctors/add")}
      >
        + Add New Doctor
      </button>
      {selectedDoctor && (
        <div className="edit-doctor-form">
          <h2>Edit Doctor</h2>

          <form onSubmit={handleUpdateDoctor}>
            <label>Full Name</label>
            <input
              type="text"
              value={selectedDoctor.full_name}
              onChange={(e) =>
                setSelectedDoctor({
                  ...selectedDoctor,
                  full_name: e.target.value,
                })
              }
            />

            <label>Specialization</label>
            <input
              type="text"
              value={selectedDoctor.specialization}
              onChange={(e) =>
                setSelectedDoctor({
                  ...selectedDoctor,
                  specialization: e.target.value,
                })
              }
            />

            <label>Qualification</label>
            <input
              type="text"
              value={selectedDoctor.qualification}
              onChange={(e) =>
                setSelectedDoctor({
                  ...selectedDoctor,
                  qualification: e.target.value,
                })
              }
            />

            <label>Experience</label>
            <input
              type="number"
              value={selectedDoctor.experience}
              onChange={(e) =>
                setSelectedDoctor({
                  ...selectedDoctor,
                  experience: e.target.value,
                })
              }
            />

            <label>Consultation Fee</label>
            <input
              type="number"
              value={selectedDoctor.consultation_fee}
              onChange={(e) =>
                setSelectedDoctor({
                  ...selectedDoctor,
                  consultation_fee: e.target.value,
                })
              }
            />

            <label>Biography</label>
            <textarea
              value={selectedDoctor.bio || ""}
              onChange={(e) =>
                setSelectedDoctor({
                  ...selectedDoctor,
                  bio: e.target.value,
                })
              }
            />

            <label>Availability</label>
            <select
              value={selectedDoctor.is_available}
              onChange={(e) =>
                setSelectedDoctor({
                  ...selectedDoctor,
                  is_available: e.target.value === "true",
                })
              }
            >
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>

            <button type="submit" disabled={isUpdating}>
              {isUpdating ? "Updating..." : "Update Doctor"}
            </button>

            <button type="button" onClick={() => setSelectedDoctor(null)}>
              Cancel
            </button>
          </form>
        </div>
      )}

      {updateMessage && <p className="update-message">{updateMessage}</p>}

      <div className="doctor-table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Specialization</th>
              <th>Qualification</th>
              <th>Experience</th>
              <th>Consultation Fee</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {doctors.map((doctor) => (
              <tr key={doctor.id}>
                <td>{doctor.full_name}</td>
                <td>{doctor.specialization}</td>
                <td>{doctor.qualification}</td>
                <td>{doctor.experience} years</td>
                <td>₹{doctor.consultation_fee}</td>
                <td>{doctor.is_available ? "Available" : "Unavailable"}</td>
                <td>
                  <button
                    className="edit-doctor-btn"
                    onClick={() => {
                      setSelectedDoctor({
                        ...doctor,
                      });
                      setUpdateMessage("");
                    }}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DoctorManagement;

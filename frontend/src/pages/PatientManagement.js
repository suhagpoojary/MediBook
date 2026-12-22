import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../style/PatientManagement.css";

function PatientManagement() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await api.get("/admin/users");

      const patientUsers = response.data.filter(
        (user) => user.role === "patient"
      );

      setPatients(patientUsers);
    } catch (error) {
      setError("Failed to load patients.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="patient-management">
      <h2>Patient Management</h2>

      <button onClick={() => navigate("/admin")}>
        Back to Dashboard
      </button>

      {loading && <p>Loading patients...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {patients.map((patient) => (
              <tr key={patient.id}>
                <td>{patient.id}</td>
                <td>{patient.full_name}</td>
                <td>{patient.email}</td>
                <td>
                  {patient.is_active ? "Active" : "Inactive"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default PatientManagement;
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import PatientLayout from "./components/PatientLayout";
import MyAppointments from "./pages/MyAppointments";
import DoctorAvailability from "./pages/DoctorAvailability";
import DoctorDashboard from "./pages/DoctorDashboard";
import ManageAvailability from "./pages/ManageAvailability";
import DoctorProfile from "./pages/DoctorProfile";
import AdminDashboard from "./pages/AdminDashboard";
import DoctorManagement from "./pages/DoctorManagement";
import AddDoctor from "./pages/AddDoctor";
import PatientManagement from "./pages/PatientManagement";
import AppointmentManagement from "./pages/AppointmentManagement";
import DoctorAppointments from "./pages/DoctorAppointments";
import Profile from "./pages/Profile";
import PatientDashboard from "./pages/PatientDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/unauthorized" element={<h1>Access Denied</h1>} />

        {/* Patient Routes */}
        <Route element={<ProtectedRoute allowedRoles={["patient"]} />}>
          <Route path="/patient" element={<PatientLayout />}>
            <Route index element={<PatientDashboard />} />

            <Route path="appointments" element={<MyAppointments />} />

            <Route path="profile" element={<Profile />} />

            <Route
              path="doctors/:doctorId/availability"
              element={<DoctorAvailability />}
            />
          </Route>
        </Route>
        {/* Doctor Routes */}
        <Route element={<ProtectedRoute allowedRoles={["doctor"]} />}>
          <Route path="/doctor" element={<DoctorDashboard />} />

          <Route path="/doctor/availability" element={<ManageAvailability />} />

          <Route path="/doctor/profile" element={<DoctorProfile />} />

          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/my-profile" element={<Profile />} />
        </Route>
        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="/admin/doctors" element={<DoctorManagement />} />

          <Route path="/admin/doctors/add" element={<AddDoctor />} />

          <Route path="/admin/patients" element={<PatientManagement />} />

          <Route
            path="/admin/appointments"
            element={<AppointmentManagement />}
          />

          <Route path="/admin/profile" element={<Profile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

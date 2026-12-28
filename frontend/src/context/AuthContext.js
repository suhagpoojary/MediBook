import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext();


export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("access_token"));
  const [isLoading, setIsLoading] = useState(true);
  const [hasDoctorProfile, setHasDoctorProfile] = useState(null);

  // Check whether doctor profile exists
  const checkDoctorProfile = async (role) => {
    if (role !== "doctor") {
      setHasDoctorProfile(null);
      return null;
    }

    try {
      await api.get("/doctors/me");
      setHasDoctorProfile(true);
      return true;
    } catch (error) {
      if (error.response?.status === 404) {
        setHasDoctorProfile(false);
        return false;
      }

      setHasDoctorProfile(null);
      return null;
    }
  };

  // Restore user after refreshing the page
  useEffect(() => {
    const restoreUser = async () => {
      const savedToken = localStorage.getItem("access_token");

      if (!savedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        setUser(response.data);
        setToken(savedToken);

        await checkDoctorProfile(response.data.role);

      } catch (error) {
        localStorage.removeItem("access_token");
        setToken(null);
        setUser(null);
        setHasDoctorProfile(null);
      } finally {
        setIsLoading(false);
      }
    };

    restoreUser();
  }, []);

  // Login function
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const accessToken = response.data.access_token;

    localStorage.setItem("access_token", accessToken);
    setToken(accessToken);

    const userResponse = await api.get("/auth/me");

    setUser(userResponse.data);

    const profileExists = await checkDoctorProfile(
      userResponse.data.role
    );

    return {
      ...userResponse.data,
      hasDoctorProfile: profileExists,
    };
  };

  // Update profile status after profile creation
  const refreshDoctorProfile = () => checkDoctorProfile("doctor");

  // Logout function
  const logout = () => {
    localStorage.removeItem("access_token");
    setToken(null);
    setUser(null);
    setHasDoctorProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isLoading,
        hasDoctorProfile,
        refreshDoctorProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
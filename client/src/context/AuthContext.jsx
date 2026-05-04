import { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser, getSetupStatus, loginUser, registerUser } from "../services/authService";

const AuthContext = createContext(null);
const STORAGE_KEY = "lohum-ewaste-auth";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY) || "");
  const [user, setUser] = useState(null);
  const [hasAdmin, setHasAdmin] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const setup = await getSetupStatus();
        setHasAdmin(setup.hasAdmin);

        if (token) {
          const response = await getCurrentUser(token);
          setUser(response.user);
        }
      } catch (error) {
        localStorage.removeItem(STORAGE_KEY);
        setToken("");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, [token]);

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    localStorage.setItem(STORAGE_KEY, response.token);
    setToken(response.token);
    setUser(response.user);
    return response.user;
  };

  const register = async (payload) => {
    const response = await registerUser(payload);
    localStorage.setItem(STORAGE_KEY, response.token);
    setToken(response.token);
    setUser(response.user);
    setHasAdmin(true);
    return response.user;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setToken("");
    setUser(null);
  };

  const value = {
    token,
    user,
    hasAdmin,
    loading,
    login,
    logout,
    register,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

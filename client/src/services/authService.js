import { apiRequest } from "./api";

export const getSetupStatus = () => apiRequest("/auth/setup-status");

export const loginUser = (credentials) =>
  apiRequest("/auth/login", {
    method: "POST",
    body: credentials,
  });

export const registerUser = (payload) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: payload,
  });

export const getCurrentUser = (token) =>
  apiRequest("/auth/me", {
    method: "GET",
    token,
  });

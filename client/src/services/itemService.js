import { apiRequest } from "./api";

const withQuery = (path, query = {}) => {
  const searchParams = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== "" && value !== undefined && value !== null) {
      searchParams.set(key, value);
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `${path}?${queryString}` : path;
};

export const fetchDashboard = (token) =>
  apiRequest("/items/dashboard", {
    method: "GET",
    token,
  });

export const fetchItems = (token, query = {}) =>
  apiRequest(withQuery("/items", query), {
    method: "GET",
    token,
  });

export const createItem = (token, payload) =>
  apiRequest("/items", {
    method: "POST",
    token,
    body: payload,
  });

export const updateItemTest = (token, itemId, payload) =>
  apiRequest(`/items/${itemId}/test`, {
    method: "PUT",
    token,
    body: payload,
  });

export const sellItem = (token, itemId, payload) =>
  apiRequest(`/items/${itemId}/sell`, {
    method: "PUT",
    token,
    body: payload,
  });

export const fetchAdminSummary = (token) =>
  apiRequest("/admin/summary", {
    method: "GET",
    token,
  });

export const fetchFranchises = (token) =>
  apiRequest("/admin/franchises", {
    method: "GET",
    token,
  });

export const createFranchise = (token, payload) =>
  apiRequest("/admin/franchises", {
    method: "POST",
    token,
    body: payload,
  });

export const fetchUsers = (token) =>
  apiRequest("/admin/users", {
    method: "GET",
    token,
  });

/**
 * MailFlow API Service
 * Centralized Axios instance with JWT auth header
 */

import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// --- Auth ---
export const register = (data) => API.post("/auth/register", data);
export const login = (data) => API.post("/auth/login", data);
export const getProfile = () => API.get("/auth/profile");

// --- Contacts ---
export const getContacts = (params) => API.get("/contacts/", { params });
export const createContact = (data) => API.post("/contacts/", data);
export const updateContact = (id, data) => API.put(`/contacts/${id}`, data);
export const deleteContact = (id) => API.delete(`/contacts/${id}`);
export const importContacts = (file) => {
  const form = new FormData();
  form.append("file", file);
  return API.post("/contacts/import", form, { headers: { "Content-Type": "multipart/form-data" } });
};
export const getGroups = () => API.get("/contacts/groups");

// --- Campaigns ---
export const getCampaigns = () => API.get("/campaigns/");
export const getCampaign = (id) => API.get(`/campaigns/${id}`);
export const createCampaign = (data) => API.post("/campaigns/", data);
export const updateCampaign = (id, data) => API.put(`/campaigns/${id}`, data);
export const deleteCampaign = (id) => API.delete(`/campaigns/${id}`);
export const sendCampaign = (id) => API.post(`/campaigns/${id}/send`);
export const scheduleCampaign = (id, data) => API.post(`/campaigns/${id}/schedule`, data);

// --- Analytics ---
export const getOverview = () => API.get("/analytics/overview");
export const getCampaignAnalytics = (id) => API.get(`/analytics/${id}`);

// src/services/http.ts
import axios from "axios";

// Use VITE_API_URL from .env or default to localhost
const API_URL =
  (import.meta as any).env?.VITE_API_URL || "http://localhost:8085/api";

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // allow cookies/session
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add JWT token to requests if available
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error("API Request Error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(
      "API Response Error:",
      error.response?.status,
      error.response?.data
    );

    if (error.response?.status === 401) {
      console.error("Unauthorized - redirecting to login");
      localStorage.removeItem("token");
      localStorage.removeItem("username");
      localStorage.removeItem("role");
      localStorage.removeItem("userId");
      localStorage.removeItem("userEmail");
      window.location.href = "/";
    }

    return Promise.reject(error);
  }
);

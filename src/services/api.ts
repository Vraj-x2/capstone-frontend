// src/services/api.ts
import { api } from "./http";

// ---------------- AUTH ----------------
export const registerUser = async (userData: any) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// Supports both POST (username/password) and GET (session) logins
export const loginUser = async (username?: string, password?: string) => {
  if (username && password) {
    const response = await api.post("/auth/login", { username, password });
    return response.data;
  } else {
    const response = await api.get("/auth/login");
    return response.data;
  }
};

export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};


// Room functions are now properly organized in roomService.ts
// This prevents conflicting star exports

// Dashboard functions are now properly organized in dashboardService.ts
// This prevents conflicting star exports


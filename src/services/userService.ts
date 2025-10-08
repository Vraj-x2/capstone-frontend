// src/services/userService.ts
import { api } from "./http";
import { User } from "../types";

// ==================== USER MANAGEMENT SERVICES ====================
export const getAllUsers = async (role?: string): Promise<User[]> => {
  const params = role ? { role } : {};
  const response = await api.get("/users", { params });
  return response.data;
};

export const getUserById = async (id: number): Promise<User> => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

export const getUserByUsername = async (username: string): Promise<User> => {
  const response = await api.get(`/users/by-username/${username}`);
  return response.data;
};

export const createUser = async (userData: Partial<User>): Promise<User> => {
  const response = await api.post("/users", userData);
  return response.data;
};

export const updateUser = async (id: number, userData: Partial<User>): Promise<User> => {
  const response = await api.put(`/users/${id}`, userData);
  return response.data;
};

export const deleteUser = async (id: number): Promise<void> => {
  await api.delete(`/users/${id}`);
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get("/users/me");
  return response.data;
};

// ==================== AUTHENTICATION SERVICES ====================
export const registerUser = async (userData: {
  username: string;
  email: string;
  password: string;
  role: string;
  [key: string]: any;
}): Promise<User> => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

export const loginUser = async (username: string, password: string): Promise<{
  token: string;
  role: string;
  userId: number;
  name: string;
}> => {
  const response = await api.post("/auth/login", { username, password });
  return response.data;
};

export const logoutUser = async (): Promise<string> => {
  const response = await api.post("/auth/logout");
  return response.data;
};

export const checkAuth = async (): Promise<string> => {
  const response = await api.get("/auth/check");
  return response.data;
};

// ==================== HELPER FUNCTIONS ====================
export const getUsersByRole = async (role: "Student" | "Professor" | "Admin" | "Other"): Promise<User[]> => {
  return getAllUsers(role);
};

export const getProfessors = async (): Promise<User[]> => {
  return getUsersByRole("Professor");
};

export const getStudents = async (): Promise<User[]> => {
  return getUsersByRole("Student");
};

export const getAdmins = async (): Promise<User[]> => {
  return getUsersByRole("Admin");
};

// Helper function to format user display name
export const getUserDisplayName = (user: User): string => {
  return user.username || user.email || `User ${user.id}`;
};

// Helper function to get user initials for avatar
export const getUserInitials = (user: User): string => {
  const name = getUserDisplayName(user);
  const words = name.split(' ');
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};
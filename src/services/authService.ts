import { api } from "./http";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  role: "ADMIN" | "PROFESSOR" | "STUDENT" | "OTHER";
  userId: number;
  name: string;
}

export const authService = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    try {
      const res = await api.post<LoginResponse>("/auth/login", credentials);

      // Save token + role to localStorage
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("userId", res.data.userId.toString());
      localStorage.setItem("username", res.data.name);
      localStorage.setItem("userEmail", res.data.name + "@sheridancollege.ca"); // Use username as email for now

      return res.data;
    } catch (error: any) {
      console.error('Auth service login error:', error.response?.data || error.message);
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
    localStorage.removeItem("userEmail");
  },

  getRole: (): string | null => {
    const role = localStorage.getItem("role");
    if (!role) return null;

    // Return role as stored (uppercase)
    return role.trim(); 
  },

  getToken: (): string | null => {
    return localStorage.getItem("token");
  },

  isLoggedIn: (): boolean => {
    return !!localStorage.getItem("token");
  },
};

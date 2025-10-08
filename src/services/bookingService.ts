import { api } from "./http";
import { Booking } from "../types";

export const bookingService = {
  // --- User-level operations ---
  getAll: async (): Promise<Booking[]> => {
    const res = await api.get("/bookings");
    return res.data;
  },

  getByUser: async (email: string): Promise<Booking[]> => {
    const res = await api.get(`/users/${email}/bookings`);
    return res.data;
  },

  create: async (lockerId: number, userEmail: string, userName: string, durationMonths: number): Promise<Booking> => {
    const res = await api.post("/bookings", null, {
      params: { lockerId, userEmail, userName, durationMonths }
    });
    return res.data;
  },

  cancel: async (id: number): Promise<Booking> => {
    const res = await api.patch(`/bookings/${id}/cancel`);
    return res.data;
  },

  extend: async (id: number, months: number): Promise<Booking> => {
    const res = await api.patch(`/bookings/${id}/extend`, null, {
      params: { months }
    });
    return res.data;
  },

  // --- Admin-level reports ---
  getSummaryReport: async (): Promise<{ count: number; revenue: number }> => {
    const res = await api.get("/admin/locker/report/summary");
    return res.data;
  },

  getExtendedStats: async (): Promise<{
    totalBookings: number;
    activeBookings: number;
    totalRevenue: number;
  }> => {
    const res = await api.get("/admin/locker/stats");
    return res.data;
  },
};

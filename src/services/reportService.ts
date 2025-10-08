import { api } from "./http";

export const reportService = {
  // Simple summary: booking count + revenue
  summary: async (): Promise<{ count: number; revenue: number }> => {
    const res = await api.get("/admin/locker/report/summary");
    return res.data;
  },

  // Extended stats: total bookings, revenue, active bookings
  stats: async (): Promise<{ totalBookings: number; totalRevenue: number; activeBookings: number }> => {
    const res = await api.get("/admin/locker/stats");
    return res.data;
  },
};

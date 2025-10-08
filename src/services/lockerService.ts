// src/services/lockerService.ts
import { api } from "./http";
import { Locker, Booking, LockerLocation, PricingRule, ContractTemplate, RoomAssignment } from "../types";

// ==================== PUBLIC LOCKER OPERATIONS ====================
export const getAvailableLockers = async (): Promise<Locker[]> => {
  const response = await api.get("/lockers");
  return response.data;
};

export const bookLocker = async (
  lockerId: number, 
  userEmail: string, 
  userName: string, 
  durationMonths: number
): Promise<Booking> => {
  const response = await api.post("/bookings", null, {
    params: { lockerId, userEmail, userName, durationMonths }
  });
  return response.data;
};

export const getUserBookings = async (email: string): Promise<Booking[]> => {
  const response = await api.get(`/users/${email}/bookings`);
  return response.data;
};

export const cancelBooking = async (id: number): Promise<Booking> => {
  const response = await api.patch(`/bookings/${id}/cancel`);
  return response.data;
};

export const extendBooking = async (id: number, months: number): Promise<Booking> => {
  const response = await api.patch(`/bookings/${id}/extend`, null, {
    params: { months }
  });
  return response.data;
};

// ==================== ADMIN LOCKER MANAGEMENT ====================
export const createLockerLocation = async (locationData: LockerLocation): Promise<LockerLocation> => {
  const response = await api.post("/admin/locker/locations", locationData);
  return response.data;
};

export const createLocker = async (lockerData: Partial<Locker>): Promise<Locker> => {
  const response = await api.post("/admin/locker/lockers", lockerData);
  return response.data;
};

export const toggleLockerStatus = async (
  id: number, 
  active: boolean, 
  online: boolean
): Promise<Locker> => {
  const response = await api.patch(`/admin/locker/lockers/${id}/status?active=${active}&online=${online}`);
  return response.data;
};

export const updateLocker = async (id: number, lockerData: Partial<Locker>): Promise<Locker> => {
  const response = await api.patch(`/admin/locker/lockers/${id}`, lockerData);
  return response.data;
};

export const deleteLocker = async (id: number): Promise<void> => {
  await api.delete(`/admin/locker/lockers/${id}`);
};

export const savePricingRule = async (pricingData: PricingRule): Promise<PricingRule> => {
  const response = await api.post("/admin/locker/pricing", pricingData);
  return response.data;
};

export const saveContractTemplate = async (templateData: ContractTemplate): Promise<ContractTemplate> => {
  const response = await api.post("/admin/locker/template", templateData);
  return response.data;
};

export const getLockerReport = async (): Promise<{ count: number; revenue: number }> => {
  const response = await api.get("/admin/locker/report/summary");
  return response.data;
};

export const getLockerStats = async (): Promise<{
  totalBookings: number;
  totalRevenue: number;
  activeBookings: number;
}> => {
  const response = await api.get("/admin/locker/stats");
  return response.data;
};

export const downloadLockerReport = async (
  startDate?: string,
  endDate?: string,
  lockerId?: number
): Promise<Blob> => {
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  if (lockerId) params.append('lockerId', lockerId.toString());

  const response = await api.get(`/admin/locker/report/download?${params.toString()}`, {
    responseType: 'blob'
  });
  return response.data;
};

export const downloadLockerReportPdf = async (
  startDate?: string,
  endDate?: string,
  lockerId?: number
): Promise<Blob> => {
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  if (lockerId) params.append('lockerId', lockerId.toString());

  const response = await api.get(`/admin/locker/report/download/pdf?${params.toString()}`, {
    responseType: 'blob'
  });
  return response.data;
};

export const uploadLockersCSV = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post("/admin/locker/upload-lockers", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return response.data;
};

// ==================== ROOM ASSIGNMENT MANAGEMENT ====================
export const getRoomAssignments = async (): Promise<RoomAssignment[]> => {
  const response = await api.get("/admin/locker/assignments");
  return response.data;
};

export const assignRoom = async (
  coordinatorId: number, 
  department: string, 
  roomNumber: string
): Promise<RoomAssignment> => {
  const response = await api.post("/admin/locker/assign-room", null, {
    params: { coordinatorId, department, roomNumber }
  });
  return response.data;
};

export const updateRoomAssignment = async (
  id: number, 
  assignmentData: Partial<RoomAssignment>
): Promise<RoomAssignment> => {
  const response = await api.patch(`/admin/locker/assignments/${id}`, assignmentData);
  return response.data;
};

export const deleteRoomAssignment = async (id: number): Promise<void> => {
  await api.delete(`/admin/locker/assignments/${id}`);
};
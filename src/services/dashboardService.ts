import { api } from './http';

export interface DashBoardEntry {
  id?: number;
  room: string;
  subject: string;
  day: string;
  date: string;
  startTime: string;
  endTime: string;
  users?: {
    id: number;
    username: string;
    email: string;
  };
}

export const getScheduleByUsername = async (username: string): Promise<DashBoardEntry[]> => {
  const response = await api.get(`/dashboard/user/${username}`);
  return response.data;
};

// Alias for backward compatibility
export const getDashboardEntriesByUsername = getScheduleByUsername;

export const getCurrentUserSchedule = async (): Promise<DashBoardEntry[]> => {
  const response = await api.get('/dashboard/user/current');
  return response.data;
};

export const createScheduleEntry = async (entryData: Partial<DashBoardEntry>): Promise<DashBoardEntry> => {
  const response = await api.post('/dashboard/add', entryData);
  return response.data;
};

// Alias for backward compatibility
export const addDashboardEntry = createScheduleEntry;

export const updateScheduleEntry = async (id: number, entryData: Partial<DashBoardEntry>): Promise<DashBoardEntry> => {
  const response = await api.put(`/dashboard/${id}`, entryData);
  return response.data;
};

// Alias for backward compatibility
export const updateDashboardEntry = updateScheduleEntry;

export const deleteScheduleEntry = async (id: number): Promise<void> => {
  await api.delete(`/dashboard/${id}`);
};

// Alias for backward compatibility
export const deleteDashboardEntry = deleteScheduleEntry;
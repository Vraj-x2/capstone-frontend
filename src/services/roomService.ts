// src/services/roomService.ts
import { api } from "./http";
import { RoomPost, RoomRequest, BookedRoom } from "../types";
import { getDashboardEntriesByUsername } from "./dashboardService";

// ==================== ROOM POST SERVICES ====================
export const createRoomPost = async (roomPostData: Partial<RoomPost>): Promise<RoomPost> => {
  const response = await api.post("/profRoomBook/roomPost", roomPostData);
  return response.data;
};

export const fetchRoomPosts = async (): Promise<RoomPost[]> => {
  const response = await api.get("/profRoomBook/roomPost");
  return response.data;
};

export const getAllRoomPosts = async (): Promise<RoomPost[]> => {
  try {
    // Try admin endpoint first
    const response = await api.get("/admin/rooms/posts");
    return response.data;
  } catch (error) {
    console.warn('Admin endpoint failed, falling back to regular endpoint:', error);
    // Fallback to regular endpoint
    const response = await api.get("/profRoomBook/roomPost");
    return response.data;
  }
};

export const fetchRoomPostById = async (id: number): Promise<RoomPost> => {
  const response = await api.get(`/profRoomBook/roomPost/${id}`);
  return response.data;
};

export const deleteRoomPost = async (id: number): Promise<void> => {
  try {
    // Try admin endpoint first
    await api.delete(`/admin/rooms/posts/${id}`);
  } catch (error) {
    console.warn('Admin delete endpoint failed, falling back to regular endpoint:', error);
    // Fallback to regular endpoint
    await api.delete(`/profRoomBook/roomPost/${id}`);
  }
};

export const getRoomPostsByUsername = async (username: string): Promise<RoomPost[]> => {
  const response = await api.get(`/profRoomBook/roomPost/user/${username}`);
  return response.data;
};

// New methods for current user and time-based filtering
export const getCurrentUserRoomPosts = async (): Promise<RoomPost[]> => {
  const response = await api.get("/profRoomBook/roomPost/current");
  return response.data;
};

export const getActiveRoomPosts = async (date?: string): Promise<RoomPost[]> => {
  const params = date ? `?date=${date}` : '';
  const response = await api.get(`/profRoomBook/roomPost/active${params}`);
  return response.data;
};

export const getPastRoomPosts = async (date?: string): Promise<RoomPost[]> => {
  const params = date ? `?date=${date}` : '';
  const response = await api.get(`/profRoomBook/roomPost/past${params}`);
  return response.data;
};

// ==================== ROOM REQUEST SERVICES ====================
export const createRoomRequest = async (roomRequestData: Partial<RoomRequest>): Promise<RoomRequest> => {
  const response = await api.post("/profRoomBook/roomRequest", roomRequestData);
  return response.data;
};

export const fetchRoomRequests = async (): Promise<RoomRequest[]> => {
  const response = await api.get("/profRoomBook/roomRequest");
  return response.data;
};

export const getAllRoomRequests = async (): Promise<RoomRequest[]> => {
  try {
    // Try admin endpoint first
    const response = await api.get("/admin/rooms/requests");
    return response.data;
  } catch (error) {
    console.warn('Admin endpoint failed, falling back to regular endpoint:', error);
    // Fallback to regular endpoint
    const response = await api.get("/profRoomBook/roomRequest");
    return response.data;
  }
};

export const deleteRoomRequest = async (id: number): Promise<void> => {
  try {
    // Try admin endpoint first
    await api.delete(`/admin/rooms/requests/${id}`);
  } catch (error) {
    console.warn('Admin delete endpoint failed, falling back to regular endpoint:', error);
    // Fallback to regular endpoint
    await api.delete(`/profRoomBook/roomRequest/${id}`);
  }
};

export const getRoomRequestsByUsername = async (username: string): Promise<RoomRequest[]> => {
  const response = await api.get(`/profRoomBook/roomRequest/user/${username}`);
  return response.data;
};

// New methods for current user and time-based filtering
export const getCurrentUserRoomRequests = async (): Promise<RoomRequest[]> => {
  const response = await api.get("/profRoomBook/roomRequest/current");
  return response.data;
};

export const getActiveRoomRequests = async (date?: string): Promise<RoomRequest[]> => {
  const params = date ? `?date=${date}` : '';
  const response = await api.get(`/profRoomBook/roomRequest/active${params}`);
  return response.data;
};

export const getPastRoomRequests = async (date?: string): Promise<RoomRequest[]> => {
  const params = date ? `?date=${date}` : '';
  const response = await api.get(`/profRoomBook/roomRequest/past${params}`);
  return response.data;
};

// ==================== ADMIN STATISTICS SERVICES ====================
export const getAdminStats = async (): Promise<{
  totalRoomPosts: number;
  totalRoomRequests: number;
  activeRoomPosts: number;
  activeRoomRequests: number;
  pastRoomPosts: number;
  pastRoomRequests: number;
}> => {
  const response = await api.get("/admin/rooms/stats");
  return response.data;
};

export const getRoomPostsCountByUser = async (): Promise<Record<string, number>> => {
  const response = await api.get("/admin/rooms/posts/count-by-user");
  return response.data;
};

export const getRoomRequestsCountByUser = async (): Promise<Record<string, number>> => {
  const response = await api.get("/admin/rooms/requests/count-by-user");
  return response.data;
};

// ==================== BOOKED ROOM SERVICES ====================
export const bookRoom = async (bookedRoomData: Partial<BookedRoom>): Promise<BookedRoom> => {
  const response = await api.post("/BookedRoom/book", bookedRoomData);
  return response.data;
};

export const fetchBookedRooms = async (): Promise<BookedRoom[]> => {
  const response = await api.get("/BookedRoom");
  return response.data;
};

export const getBookedRoomById = async (id: number): Promise<BookedRoom> => {
  const response = await api.get(`/BookedRoom/${id}`);
  return response.data;
};

export const getBookedRoomsByUsername = async (username: string): Promise<BookedRoom[]> => {
  const response = await api.get(`/BookedRoom/user/${username}`);
  return response.data;
};

export const deleteBookedRoom = async (id: number): Promise<void> => {
  await api.delete(`/BookedRoom/${id}`);
};

// ==================== HELPER FUNCTIONS ====================
export const formatRoomTime = (startTime: string, endTime: string): string => {
  const start = new Date(`2000-01-01T${startTime}`);
  const end = new Date(`2000-01-01T${endTime}`);
  
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };
  
  return `${formatTime(start)} - ${formatTime(end)}`;
};

export const formatRoomDate = (dateString: string): string => {
  // Parse date string to avoid timezone issues
  const [year, month, day] = dateString.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const isRoomAvailable = (roomPost: RoomPost): boolean => {
  const now = new Date();
  
  // Parse date string to avoid timezone issues
  const [year, month, day] = roomPost.date.split('-');
  const roomDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  const endTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 
                          parseInt(roomPost.endTime.split(':')[0]), 
                          parseInt(roomPost.endTime.split(':')[1]));
  
  // Room is available if:
  // 1. The room date is in the future, OR
  // 2. The room date is today AND the current time is before the room's end time
  const isFutureDate = roomDate > new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const isTodayAndNotEnded = roomDate.toDateString() === now.toDateString() && now < endTime;
  
  return isFutureDate || isTodayAndNotEnded;
};

export const getRoomCapacityStatus = (roomPost: RoomPost, currentBookings: number = 0): {
  status: 'available' | 'limited' | 'full';
  message: string;
} => {
  const available = roomPost.capacity - currentBookings;
  
  if (available <= 0) {
    return { status: 'full', message: 'Room is full' };
  } else if (available <= 3) {
    return { status: 'limited', message: `${available} spots left` };
  } else {
    return { status: 'available', message: `${available} spots available` };
  }
};

export const getDetailedRoomStatus = (roomPost: RoomPost): {
  status: 'available' | 'past' | 'full';
  message: string;
  color: string;
  icon: string;
} => {
  const now = new Date();
  
  // Parse date string to avoid timezone issues
  const [year, month, day] = roomPost.date.split('-');
  const roomDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  const startTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 
                           parseInt(roomPost.startTime.split(':')[0]), 
                           parseInt(roomPost.startTime.split(':')[1]));
  const endTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 
                         parseInt(roomPost.endTime.split(':')[0]), 
                         parseInt(roomPost.endTime.split(':')[1]));
  
  // Check if room is in the past (either past date or past end time today)
  if (roomDate < new Date(now.getFullYear(), now.getMonth(), now.getDate()) || now > endTime) {
    return {
      status: 'past',
      message: 'Room session ended',
      color: 'bg-gray-100 text-gray-800',
      icon: '⏰'
    };
  }
  
  // Check if room is currently active (today and within time range)
  if (roomDate.toDateString() === now.toDateString() && now >= startTime && now <= endTime) {
    return {
      status: 'available',
      message: 'Room is currently active',
      color: 'bg-green-100 text-green-800',
      icon: '🟢'
    };
  }
  
  // Future rooms or rooms not started today - treat as available
  return {
    status: 'available',
    message: 'Room is available for booking',
    color: 'bg-blue-100 text-blue-800',
    icon: '📅'
  };
};

// Check if a user has schedule conflicts for a given day and time
export const checkScheduleConflict = async (username: string, date: string, startTime: string, endTime: string): Promise<{
  hasConflict: boolean;
  conflictingEntry?: any;
  message?: string;
}> => {
  try {
    // Get user's schedule entries
    const scheduleEntries = await getDashboardEntriesByUsername(username);
    
    // Convert date to day of week
    const requestDate = new Date(date);
    const dayOfWeek = requestDate.toLocaleDateString('en-US', { weekday: 'long' });
    
    // Parse times for comparison
    const requestStartTime = parseTime(startTime);
    const requestEndTime = parseTime(endTime);
    
    // Check for conflicts with existing schedule entries
    const conflictingEntry = scheduleEntries.find(entry => {
      // Same day of week
      if (entry.day !== dayOfWeek) return false;
      
      // Parse existing entry times
      const entryStartTime = parseTime(entry.startTime);
      const entryEndTime = parseTime(entry.endTime);
      
      // Check for time overlap
      return (requestStartTime < entryEndTime && requestEndTime > entryStartTime);
    });
    
    if (conflictingEntry) {
      return {
        hasConflict: true,
        conflictingEntry,
        message: `You already have "${conflictingEntry.subject}" scheduled from ${conflictingEntry.startTime} to ${conflictingEntry.endTime} on ${dayOfWeek}s. Please choose a different time or day.`
      };
    }
    
    return { hasConflict: false };
  } catch (error) {
    console.error('Error checking schedule conflict:', error);
    return { hasConflict: false };
  }
};

// Helper function to parse time string to minutes for comparison
const parseTime = (timeStr: string): number => {
  const [time, period] = timeStr.split(' ');
  const [hours, minutes] = time.split(':');
  let hour24 = parseInt(hours);
  
  if (period === 'PM' && hour24 !== 12) {
    hour24 += 12;
  } else if (period === 'AM' && hour24 === 12) {
    hour24 = 0;
  }
  
  return hour24 * 60 + parseInt(minutes);
};
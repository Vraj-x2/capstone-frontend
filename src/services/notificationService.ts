// src/services/notificationService.ts
import { api } from "./http";

export interface Notification {
  id?: number;
  userId: number;
  title: string;
  message: string;
  type: 'ROOM_POST' | 'ROOM_REQUEST' | 'MESSAGE' | 'SYSTEM' | 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  read: boolean;
  timestamp: string;
  senderUsername?: string; // For MESSAGE type notifications - who sent the message
  senderId?: number; // For MESSAGE type notifications - sender's user ID
}

// ==================== NOTIFICATION SERVICES ====================
export const fetchNotifications = async (): Promise<Notification[]> => {
  const response = await api.get("/notifications");
  return response.data;
};

export const getUserNotifications = async (userId: number): Promise<Notification[]> => {
  const response = await api.get(`/notifications/user/${userId}`);
  return response.data;
};

export const createNotification = async (notificationData: Partial<Notification>): Promise<Notification> => {
  const response = await api.post("/notifications", notificationData);
  return response.data;
};

export const markNotificationAsRead = async (notificationId: number): Promise<Notification> => {
  const response = await api.patch(`/notifications/${notificationId}/read`);
  return response.data;
};

export const markAllNotificationsAsRead = async (userId: number): Promise<{ message: string }> => {
  const response = await api.patch(`/notifications/user/${userId}/read-all`);
  return response.data;
};

export const deleteNotification = async (notificationId: number): Promise<void> => {
  await api.delete(`/notifications/${notificationId}`);
};

export const getUnreadNotificationCount = async (userId: number): Promise<{ count: number }> => {
  const response = await api.get(`/notifications/user/${userId}/unread-count`);
  return response.data;
};

// ==================== HELPER FUNCTIONS ====================
export const formatNotificationTime = (timestamp: string): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 1) {
    return 'Just now';
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
  } else if (diffInMinutes < 1440) { // 24 hours
    const hours = Math.floor(diffInMinutes / 60);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  }
};

export const getNotificationIcon = (type: string): string => {
  switch (type) {
    case 'ROOM_POST':
      return '🏢';
    case 'ROOM_REQUEST':
      return '📋';
    case 'MESSAGE':
      return '💬';
    case 'SYSTEM':
      return '🔔';
    case 'INFO':
      return 'ℹ️';
    case 'SUCCESS':
      return '✅';
    case 'WARNING':
      return '⚠️';
    case 'ERROR':
      return '❌';
    default:
      return '📢';
  }
};

export const getNotificationColor = (type: string): string => {
  switch (type) {
    case 'ROOM_POST':
      return 'bg-blue-100 text-blue-800';
    case 'ROOM_REQUEST':
      return 'bg-green-100 text-green-800';
    case 'MESSAGE':
      return 'bg-purple-100 text-purple-800';
    case 'SYSTEM':
      return 'bg-yellow-100 text-yellow-800';
    case 'INFO':
      return 'bg-blue-100 text-blue-800';
    case 'SUCCESS':
      return 'bg-green-100 text-green-800';
    case 'WARNING':
      return 'bg-yellow-100 text-yellow-800';
    case 'ERROR':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};
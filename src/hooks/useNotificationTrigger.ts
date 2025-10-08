import { useCallback } from 'react';
import { createNotification } from '../services/notificationService';

interface NotificationData {
  userId: number;
  title: string;
  message: string;
  type: 'ROOM_POST' | 'ROOM_REQUEST' | 'MESSAGE' | 'SYSTEM' | 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  senderUsername?: string;
  senderId?: number;
}

export const useNotificationTrigger = () => {
  const triggerNotification = useCallback(async (data: NotificationData) => {
    try {
      const notificationPayload = {
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type,
        read: false,
        timestamp: new Date().toISOString(),
        senderUsername: data.senderUsername,
        senderId: data.senderId
      };
      const result = await createNotification(notificationPayload);
      return result;
    } catch (error) {
      console.error('Error creating notification:', error);
    }
  }, []);

  const notifyRoomPost = useCallback((userId: number, roomName: string, postedBy: string, location?: string) => {
    return triggerNotification({
      userId,
      title: 'New Room Posted',
      message: `Room ${roomName}${location ? ` at ${location}` : ''} has been posted by ${postedBy}`,
      type: 'ROOM_POST'
    });
  }, [triggerNotification]);

  const notifyRoomRequest = useCallback((userId: number, description: string, requestedBy: string, location?: string) => {
    return triggerNotification({
      userId,
      title: 'New Room Request',
      message: `Room request${location ? ` for ${location}` : ''}: "${description}" from ${requestedBy}`,
      type: 'ROOM_REQUEST'
    });
  }, [triggerNotification]);

  const notifySystemMessage = useCallback((userId: number, title: string, message: string) => {
    return triggerNotification({
      userId,
      title,
      message,
      type: 'SYSTEM'
    });
  }, [triggerNotification]);

  const notifySuccess = useCallback((userId: number, title: string, message: string) => {
    return triggerNotification({
      userId,
      title,
      message,
      type: 'SUCCESS'
    });
  }, [triggerNotification]);

  const notifyWarning = useCallback((userId: number, title: string, message: string) => {
    return triggerNotification({
      userId,
      title,
      message,
      type: 'WARNING'
    });
  }, [triggerNotification]);

  const notifyError = useCallback((userId: number, title: string, message: string) => {
    return triggerNotification({
      userId,
      title,
      message,
      type: 'ERROR'
    });
  }, [triggerNotification]);

  const notifyChatMessage = useCallback((userId: number, senderName: string, message: string, senderId?: number) => {
    return triggerNotification({
      userId,
      title: 'New Message',
      message: `You have a new message from ${senderName}: ${message.substring(0, 50)}${message.length > 50 ? '...' : ''}`,
      type: 'MESSAGE' as const,
      senderUsername: senderName,
      senderId: senderId
    });
  }, [triggerNotification]);

  // Location-based notification functions
  const notifyRoomPostToMatchingUsers = useCallback(async (
    allUsers: any[], 
    roomName: string, 
    postedBy: string, 
    location: string,
    currentUserId: number
  ) => {
    // Get all users except the current user
    const targetUsers = allUsers.filter(user => user.id !== currentUserId);
    
    // Send notifications to all users (they'll be filtered by location on the frontend)
    // The backend or frontend filtering will handle location matching
    const notificationPromises = targetUsers.map(user => 
      triggerNotification({
        userId: user.id,
        title: 'New Room Posted',
        message: `Room ${roomName} at ${location} has been posted by ${postedBy}`,
        type: 'ROOM_POST'
      })
    );
    
    try {
      await Promise.all(notificationPromises);
    } catch (error) {
      console.error('Error sending room post notifications:', error);
    }
  }, [triggerNotification]);

  const notifyRoomRequestToMatchingUsers = useCallback(async (
    allUsers: any[], 
    description: string, 
    requestedBy: string, 
    location: string,
    currentUserId: number
  ) => {
    // Get all users except the current user
    const targetUsers = allUsers.filter(user => user.id !== currentUserId);
    
    // Send notifications to all users (they'll be filtered by location on the frontend)
    const notificationPromises = targetUsers.map(user => 
      triggerNotification({
        userId: user.id,
        title: 'New Room Request',
        message: `Room request for ${location}: "${description}" from ${requestedBy}`,
        type: 'ROOM_REQUEST'
      })
    );
    
    try {
      await Promise.all(notificationPromises);
    } catch (error) {
      console.error('Error sending room request notifications:', error);
    }
  }, [triggerNotification]);

  return {
    triggerNotification,
    notifyRoomPost,
    notifyRoomRequest,
    notifySystemMessage,
    notifySuccess,
    notifyWarning,
    notifyError,
    notifyChatMessage,
    notifyRoomPostToMatchingUsers,
    notifyRoomRequestToMatchingUsers
  };
};


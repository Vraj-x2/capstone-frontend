// src/services/messageService.ts
import { api } from "./http";
import { createNotification } from "./notificationService";

export interface Message {
  senderId: number;
  receiverId: number;
  content: string;
  timestamp: string;
}

export interface ChatUser {
  id: number;
  username: string;
  role: string;
  profilePicture?: string;
}

// ==================== MESSAGE SERVICES ====================
export const sendMessage = async (messageData: {
  senderId: number;
  receiverId: number;
  content: string;
}): Promise<Message> => {
  const response = await api.post("/messages", messageData);
  
  // Create notification for the receiver
  try {
    await createNotification({
      userId: messageData.receiverId,
      title: "New Message",
      message: `You have a new message: ${messageData.content.substring(0, 50)}${messageData.content.length > 50 ? '...' : ''}`,
      type: 'MESSAGE',
      read: false,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error creating message notification:', error);
  }
  
  return response.data;
};

export const getMessagesBetween = async (user1Id: number, user2Id: number): Promise<Message[]> => {
  const response = await api.get(`/messages/${user1Id}/${user2Id}`);
  return response.data;
};

export const getUnreadMessages = async (userId: number): Promise<Message[]> => {
  const response = await api.get(`/messages/unread/${userId}`);
  return response.data;
};

export const getUnreadMessageCount = async (userId: number): Promise<number> => {
  const response = await api.get(`/messages/unread-count/${userId}`);
  return response.data;
};

// ==================== HELPER FUNCTIONS ====================
export const formatMessageTime = (timestamp: string): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 1) {
    return "Just now";
  } else if (diffInHours < 24) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (diffInHours < 48) {
    return "Yesterday";
  } else {
    return date.toLocaleDateString();
  }
};

export const groupMessagesByDate = (messages: Message[]): { [key: string]: Message[] } => {
  return messages.reduce((groups, message) => {
    const date = new Date(message.timestamp).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {} as { [key: string]: Message[] });
};
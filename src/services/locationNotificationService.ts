// src/services/locationNotificationService.ts
import { createNotification } from './notificationService';
import { getAllUsers } from './userService';
import { getRoomPostsByUsername } from './roomService';

export interface LocationBasedNotification {
  type: 'ROOM_POST' | 'ROOM_REQUEST';
  title: string;
  message: string;
  location: string;
  postedBy: string;
  currentUserId: number;
}

// Helper function to check if locations match
const doLocationsMatch = (userLocation: string, notificationLocation: string): boolean => {
  const userLoc = userLocation.toLowerCase();
  const notifLoc = notificationLocation.toLowerCase();
  
  // Exact match
  if (userLoc === notifLoc) return true;
  
  // One contains the other
  if (userLoc.includes(notifLoc) || notifLoc.includes(userLoc)) return true;
  
  // Building-level matching (e.g., "Building C" matches "Building C, Floor 1")
  const userBuilding = userLoc.split(',')[0].trim();
  const notifBuilding = notifLoc.split(',')[0].trim();
  if (userBuilding === notifBuilding && userBuilding.length > 0) return true;
  
  return false;
};

// Send notifications only to users who have rooms in matching locations
export const sendLocationBasedNotification = async (notificationData: LocationBasedNotification) => {
  try {
    // Get all users
    const allUsers = await getAllUsers();
    
    // Filter out the current user
    const targetUsers = allUsers.filter(user => user.id !== notificationData.currentUserId);
    
    // For each target user, check if they have rooms in matching locations
    const matchingUsers = [];
    
    for (const user of targetUsers) {
      try {
        // Get user's room posts to check their locations
        const userRoomPosts = await getRoomPostsByUsername(user.username);
        
        // Check if any of the user's room locations match the notification location
        const hasMatchingLocation = userRoomPosts.some(roomPost => 
          doLocationsMatch(roomPost.location, notificationData.location)
        );
        
        if (hasMatchingLocation) {
          matchingUsers.push(user);
        }
      } catch (error) {
        console.error(`Error checking locations for user ${user.username}:`, error);
        // Continue with other users even if one fails
      }
    }
    
    // Send notifications only to matching users
    const notificationPromises = matchingUsers.map(user => 
      createNotification({
        userId: user.id,
        title: notificationData.title,
        message: notificationData.message,
        type: notificationData.type,
        read: false,
        timestamp: new Date().toISOString()
      })
    );
    
    await Promise.all(notificationPromises);
    
    console.log(`Sent ${notificationData.type} notifications to ${matchingUsers.length} matching users`);
    return { success: true, notifiedUsers: matchingUsers.length };
    
  } catch (error) {
    console.error('Error sending location-based notifications:', error);
    return { success: false, error: error.message };
  }
};

// Convenience functions for specific notification types
export const notifyNewRoomPost = async (
  roomName: string, 
  location: string, 
  postedBy: string, 
  currentUserId: number
) => {
  return sendLocationBasedNotification({
    type: 'ROOM_POST',
    title: 'New Room Posted',
    message: `Room ${roomName} at ${location} has been posted by ${postedBy}`,
    location,
    postedBy,
    currentUserId
  });
};

export const notifyNewRoomRequest = async (
  description: string, 
  location: string, 
  requestedBy: string, 
  currentUserId: number
) => {
  return sendLocationBasedNotification({
    type: 'ROOM_REQUEST',
    title: 'New Room Request',
    message: `Room request for ${location}: "${description}" from ${requestedBy}`,
    location,
    postedBy: requestedBy,
    currentUserId
  });
};

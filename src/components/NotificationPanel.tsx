import React, { useState, useEffect } from 'react';
import { 
  BellIcon, 
  XMarkIcon,
  CheckIcon,
  TrashIcon,
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline';
import { 
  getUserNotifications, 
  markNotificationAsRead, 
  markAllNotificationsAsRead,
  deleteNotification,
  getUnreadNotificationCount,
  formatNotificationTime,
  getNotificationIcon,
  getNotificationColor,
  Notification
} from '../services/notificationService';
import { sendMessage } from '../services/messageService';
import { useNavigate } from 'react-router-dom';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  userId: number;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ isOpen, onClose, userId }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen && userId) {
      loadNotifications();
    }
  }, [isOpen, userId]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const [notificationsData, unreadData] = await Promise.all([
        getUserNotifications(userId),
        getUnreadNotificationCount(userId)
      ]);
      setNotifications(notificationsData);
      setUnreadCount(unreadData.count);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await markNotificationAsRead(notificationId);
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId ? { ...notif, read: true } : notif
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead(userId);
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, read: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const handleDeleteNotification = async (notificationId: number) => {
    try {
      await deleteNotification(notificationId);
      setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
      // Update unread count if the deleted notification was unread
      const deletedNotification = notifications.find(notif => notif.id === notificationId);
      if (deletedNotification && !deletedNotification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const handleOpenChat = (notification: Notification) => {
    // Mark notification as read
    if (notification.id && !notification.read) {
      handleMarkAsRead(notification.id);
    }
    
    // Close the notification panel
    onClose();
    
    // Navigate to chat page
    // You can pass the sender info via state if needed
    navigate('/chat', { 
      state: { 
        openChatWithUserId: notification.senderId,
        openChatWithUsername: notification.senderUsername 
      } 
    });
  };

  const handleQuickReply = async (notification: Notification) => {
    if (!replyMessage.trim() || !notification.senderId) return;

    try {
      setSending(true);
      await sendMessage({
        senderId: userId,
        receiverId: notification.senderId,
        content: replyMessage.trim()
      });

      // Mark notification as read
      if (notification.id && !notification.read) {
        await handleMarkAsRead(notification.id);
      }

      // Clear reply state
      setReplyMessage('');
      setReplyingTo(null);
      
      alert('Reply sent successfully!');
    } catch (error) {
      console.error('Error sending reply:', error);
      alert('Failed to send reply. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const toggleReply = (notificationId: number) => {
    if (replyingTo === notificationId) {
      setReplyingTo(null);
      setReplyMessage('');
    } else {
      setReplyingTo(notificationId);
      setReplyMessage('');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to clear all notifications? They will be marked as read and removed from view.')) {
      return;
    }
    
    try {
      // Mark all as read first
      await handleMarkAllAsRead();
      
      // Clear from local state (but they stay in database)
      setNotifications([]);
      setUnreadCount(0);
      
      // Close the panel
      onClose();
    } catch (error) {
      console.error('Error clearing all notifications:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose}></div>
      
      <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center">
              <BellIcon className="w-6 h-6 text-gray-600 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
              {unreadCount > 0 && (
                <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
                  {unreadCount}
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <XMarkIcon className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Actions */}
          {notifications.length > 0 && (
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <button
                onClick={handleMarkAllAsRead}
                disabled={unreadCount === 0}
                className="flex items-center text-sm text-blue-600 hover:text-blue-700 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                <CheckIcon className="w-4 h-4 mr-1" />
                Mark all as read
              </button>
              <button
                onClick={handleClearAll}
                className="flex items-center text-sm text-red-600 hover:text-red-700"
              >
                <TrashIcon className="w-4 h-4 mr-1" />
                Clear all
              </button>
            </div>
          )}

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-gray-500">
                <BellIcon className="w-12 h-12 mb-2" />
                <p className="text-sm">No notifications yet</p>
              </div>
            ) : (
              <div className="p-4 space-y-3">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 rounded-lg border transition-all duration-200 ${
                      notification.read 
                        ? 'bg-gray-50 border-gray-200' 
                        : 'bg-blue-50 border-blue-200 shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <span className="text-lg mr-2">
                            {getNotificationIcon(notification.type)}
                          </span>
                          <h3 className={`text-sm font-medium ${
                            notification.read ? 'text-gray-700' : 'text-gray-900'
                          }`}>
                            {notification.title}
                          </h3>
                          <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getNotificationColor(notification.type)}`}>
                            {notification.type.replace('_', ' ')}
                          </span>
                        </div>
                        {notification.type === 'MESSAGE' && notification.senderUsername && (
                          <p className="text-xs text-purple-600 font-medium mb-1">
                            From: {notification.senderUsername}
                          </p>
                        )}
                        <p className={`text-sm mb-2 ${
                          notification.read ? 'text-gray-600' : 'text-gray-700'
                        }`}>
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatNotificationTime(notification.timestamp)}
                        </p>
                      </div>
                      
                      <div className="flex flex-col space-y-1 ml-2">
                        {!notification.read && (
                          <button
                            onClick={() => notification.id && handleMarkAsRead(notification.id)}
                            className="p-1 hover:bg-blue-100 rounded transition-colors"
                            title="Mark as read"
                          >
                            <CheckIcon className="w-4 h-4 text-blue-600" />
                          </button>
                        )}
                        <button
                          onClick={() => notification.id && handleDeleteNotification(notification.id)}
                          className="p-1 hover:bg-red-100 rounded transition-colors"
                          title="Delete notification"
                        >
                          <TrashIcon className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </div>

                    {/* Chat message actions */}
                    {notification.type === 'MESSAGE' && notification.senderId && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleOpenChat(notification)}
                            className="flex-1 flex items-center justify-center px-3 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors text-sm font-medium"
                          >
                            <ChatBubbleLeftRightIcon className="w-4 h-4 mr-1" />
                            Open Chat
                          </button>
                          <button
                            onClick={() => notification.id && toggleReply(notification.id)}
                            className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium"
                          >
                            <PaperAirplaneIcon className="w-4 h-4 mr-1" />
                            {replyingTo === notification.id ? 'Cancel' : 'Quick Reply'}
                          </button>
                        </div>

                        {/* Quick reply input */}
                        {replyingTo === notification.id && (
                          <div className="mt-3">
                            <textarea
                              value={replyMessage}
                              onChange={(e) => setReplyMessage(e.target.value)}
                              placeholder="Type your reply..."
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                              rows={3}
                              disabled={sending}
                            />
                            <button
                              onClick={() => handleQuickReply(notification)}
                              disabled={!replyMessage.trim() || sending}
                              className="mt-2 w-full flex items-center justify-center px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <PaperAirplaneIcon className="w-4 h-4 mr-1" />
                              {sending ? 'Sending...' : 'Send Reply'}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationPanel;




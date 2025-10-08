import React, { useState, useEffect, useRef } from 'react';
import { MessageCircleIcon, SearchIcon, SendIcon, UserIcon, ShieldIcon, EyeIcon, X } from 'lucide-react';
import { sendMessage, getMessagesBetween, getUnreadMessageCount, formatMessageTime, groupMessagesByDate, Message, ChatUser } from '../../services/messageService';
import { getAllUsers } from '../../services/userService';
import { useNotificationTrigger } from '../../hooks/useNotificationTrigger';

interface Contact extends ChatUser {
  lastMessage?: string;
  unread: number;
  lastMessageTime?: string;
}

const AdminChat: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const currentUserId = parseInt(localStorage.getItem('userId') || '0');
  const currentUsername = localStorage.getItem('username') || '';
  const { notifyChatMessage } = useNotificationTrigger();

  useEffect(() => {
    loadContacts();
  }, []);

  useEffect(() => {
    if (selectedContact) {
      loadMessages(selectedContact.id);
    }
  }, [selectedContact]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadContacts = async () => {
    try {
      setLoading(true);
      const users = await getAllUsers();
      
      // Filter out current user and create contacts
      const filteredUsers = users
        .filter(user => user.id !== currentUserId)
        .map(user => ({
          ...user,
          lastMessage: '',
          unread: 0,
          lastMessageTime: ''
        }));

      // Load unread message counts for each contact
      const contactsWithUnread = await Promise.all(
        filteredUsers.map(async (user) => {
          try {
            const unreadCount = await getUnreadMessageCount(user.id);
            return { ...user, unread: unreadCount };
          } catch (error) {
            console.error(`Failed to get unread count for user ${user.id}:`, error);
            return { ...user, unread: 0 };
          }
        })
      );

      setContacts(contactsWithUnread);
    } catch (error) {
      console.error('Failed to load contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (contactId: number) => {
    try {
      setLoading(true);
      const messagesData = await getMessagesBetween(currentUserId, contactId);
      setMessages(messagesData);
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedContact || sending) return;

    try {
      setSending(true);
      const newMessage = await sendMessage({
        senderId: currentUserId,
        receiverId: selectedContact.id,
        content: messageInput.trim()
      });

      setMessages(prev => [...prev, newMessage]);
      setMessageInput('');
      
      // Update last message in contacts
      setContacts(prev => prev.map(contact => 
        contact.id === selectedContact.id 
          ? { ...contact, lastMessage: newMessage.content, lastMessageTime: newMessage.timestamp }
          : contact
      ));

      // Send notification to the recipient
      if (selectedContact) {
        try {
          await notifyChatMessage(selectedContact.id, currentUsername, messageInput, currentUserId);
        } catch (error) {
          console.error('Failed to send notification:', error);
        }
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const filteredContacts = contacts.filter(contact =>
    contact.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedMessages = groupMessagesByDate(messages);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <ShieldIcon className="h-8 w-8 mr-3 text-blue-600" />
          Admin Chat System
        </h1>
        <p className="text-gray-600 mt-2">Communicate with faculty, students, and staff members</p>
      </div>

      <div className="flex h-[calc(100vh-200px)] bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Contacts Sidebar */}
        <div className="w-1/3 border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center mb-3">
              <MessageCircleIcon className="h-6 w-6 mr-2 text-blue-600" />
              All Users
            </h2>
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading && contacts.length === 0 ? (
              <div className="p-4 text-center text-gray-500">Loading users...</div>
            ) : (
              <div className="space-y-1 p-2">
                {filteredContacts.map((contact) => (
                  <div
                    key={contact.id}
                    onClick={() => setSelectedContact(contact)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedContact?.id === contact.id
                        ? 'bg-blue-50 border-l-4 border-blue-500'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          contact.role === 'ADMIN' ? 'bg-red-100' :
                          contact.role === 'PROFESSOR' ? 'bg-blue-100' :
                          'bg-green-100'
                        }`}>
                          <UserIcon className={`h-5 w-5 ${
                            contact.role === 'ADMIN' ? 'text-red-600' :
                            contact.role === 'PROFESSOR' ? 'text-blue-600' :
                            'text-green-600'
                          }`} />
                        </div>
                        {contact.unread > 0 && (
                          <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                            {contact.unread}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {contact.username}
                          </p>
                          {contact.lastMessageTime && (
                            <p className="text-xs text-gray-500">
                              {formatMessageTime(contact.lastMessageTime)}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            contact.role === 'ADMIN' ? 'bg-red-100 text-red-800' :
                            contact.role === 'PROFESSOR' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {contact.role}
                          </span>
                          {contact.lastMessage && (
                            <p className="text-xs text-gray-500 truncate max-w-32">
                              {contact.lastMessage}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedContact ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      selectedContact.role === 'ADMIN' ? 'bg-red-100' :
                      selectedContact.role === 'PROFESSOR' ? 'bg-blue-100' :
                      'bg-green-100'
                    }`}>
                      <UserIcon className={`h-5 w-5 ${
                        selectedContact.role === 'ADMIN' ? 'text-red-600' :
                        selectedContact.role === 'PROFESSOR' ? 'text-blue-600' :
                        'text-green-600'
                      }`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {selectedContact.username}
                      </h3>
                      <p className="text-sm text-gray-500">{selectedContact.role}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowProfile(true)}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm"
                  >
                    <EyeIcon size={16} />
                    View Profile
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loading ? (
                  <div className="text-center text-gray-500">Loading messages...</div>
                ) : messages.length === 0 ? (
                  <div className="text-center text-gray-500">
                    <MessageCircleIcon className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                    <p>No messages yet. Start a conversation!</p>
                  </div>
                ) : (
                  Object.entries(groupedMessages).map(([date, dayMessages]) => (
                    <div key={date}>
                      <div className="text-center mb-4">
                        <span className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                          {new Date(date).toLocaleDateString()}
                        </span>
                      </div>
                      {dayMessages.map((message) => (
                        <div
                          key={`${message.senderId}-${message.timestamp}`}
                          className={`flex ${message.senderId === currentUserId ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                              message.senderId === currentUserId
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-200 text-gray-900'
                            }`}
                          >
                            <p className="text-sm">{message.content}</p>
                            <p
                              className={`text-xs mt-1 ${
                                message.senderId === currentUserId
                                  ? 'text-blue-100'
                                  : 'text-gray-500'
                              }`}
                            >
                              {formatMessageTime(message.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={sending}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || sending}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <SendIcon className="h-4 w-4" />
                    <span>{sending ? 'Sending...' : 'Send'}</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <ShieldIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a user</h3>
                <p className="text-gray-500">Choose a user from the sidebar to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Profile Modal */}
      {showProfile && selectedContact && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">User Profile</h2>
              <button
                onClick={() => setShowProfile(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  selectedContact.role === 'ADMIN' ? 'bg-red-100' :
                  selectedContact.role === 'PROFESSOR' ? 'bg-blue-100' :
                  'bg-green-100'
                }`}>
                  <UserIcon className={`h-8 w-8 ${
                    selectedContact.role === 'ADMIN' ? 'text-red-600' :
                    selectedContact.role === 'PROFESSOR' ? 'text-blue-600' :
                    'text-green-600'
                  }`} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {selectedContact.username}
                  </h3>
                  <p className="text-sm text-gray-500 capitalize">
                    {selectedContact.role.toLowerCase()}
                  </p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email Address</label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                    {selectedContact.email || 'Not provided'}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Role</label>
                  <div className="mt-1">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      selectedContact.role === 'ADMIN' ? 'bg-red-100 text-red-800' :
                      selectedContact.role === 'PROFESSOR' ? 'bg-blue-100 text-blue-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      <ShieldIcon className="w-4 h-4 mr-1" />
                      {selectedContact.role}
                    </span>
                  </div>
                </div>
                
                {selectedContact.department && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Department</label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                      {selectedContact.department}
                    </p>
                  </div>
                )}
                
                {selectedContact.socialLinks && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Social Links</label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded break-all">
                      {selectedContact.socialLinks}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600 text-center">
                  This is a read-only profile view. As an admin, you can see user details but cannot edit them from this interface.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminChat;


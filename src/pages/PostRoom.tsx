import React, { useState, useEffect } from 'react';
import { createRoomPost, deleteRoomPost, getRoomPostsByUsername, checkScheduleConflict } from '../services/roomService';
import { fetchRoomRequests, getActiveRoomRequests, getPastRoomRequests } from '../services/roomService';
import { getScheduleByUsername } from '../services/dashboardService';
import { RoomPost } from '../types';
import { useNotificationTrigger } from '../hooks/useNotificationTrigger';
import { notifyNewRoomPost } from '../services/locationNotificationService';

const RoomPostForm: React.FC = () => {
  const { notifyRoomPost } = useNotificationTrigger();
  
  const [formData, setFormData] = useState({
    room: '',
    date: '',
    startTime: '',
    endTime: '',
    description: '',
    location: '',
    capacity: '',
    resources: ''
  });

  const [selectedResources, setSelectedResources] = useState<string[]>([]);

  // Define unified list of available resources
  const availableResources = [
    'Projector',
    'Whiteboard',
    'Blackboard',
    'Computer',
    'Laptop',
    'Speakers',
    'Microphone',
    'Air Conditioning',
    'Fans',
    'Chairs',
    'Tables',
    'Internet/WiFi',
    'Smart Board',
    'DVD Player',
    'Television',
    'Printer',
    'Scanner',
    'Fax Machine',
    'Telephone',
    'Desk',
    'Filing Cabinet',
    'Bookshelf',
    'Coffee Machine',
    'Water Dispenser'
  ];

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userRoomPosts, setUserRoomPosts] = useState<RoomPost[]>([]);
  const [userActivePosts, setUserActivePosts] = useState<RoomPost[]>([]);
  const [userPastPosts, setUserPastPosts] = useState<RoomPost[]>([]);
  const [scheduleEntries, setScheduleEntries] = useState<any[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'active' | 'past'>('all');
  
  // Check if user is admin
  const userRole = localStorage.getItem('role');
  const isAdmin = userRole === 'Admin';
  
  // Room request states
  const [allRoomRequests, setAllRoomRequests] = useState<any[]>([]);
  const [activeRoomRequests, setActiveRoomRequests] = useState<any[]>([]);
  const [pastRoomRequests, setPastRoomRequests] = useState<any[]>([]);
  const [showRoomRequests, setShowRoomRequests] = useState(false);

  // Fetch user's room posts and room requests
  useEffect(() => {
    const username = localStorage.getItem('username');
    if (username) {
      Promise.all([
        getRoomPostsByUsername(username),
        fetchRoomRequests(),
        getActiveRoomRequests(),
        getPastRoomRequests(),
        getScheduleByUsername(username)
      ])
        .then(([userPosts, allRequests, activeRequests, pastRequests, schedule]) => {
          setUserRoomPosts(userPosts);
          setScheduleEntries(schedule);
          
          // Filter user's posts by active/past status
          const now = new Date();
          const activePosts = userPosts.filter(post => {
            const endTime = new Date(`${post.date}T${post.endTime}`);
            return endTime > now;
          });
          const pastPosts = userPosts.filter(post => {
            const endTime = new Date(`${post.date}T${post.endTime}`);
            return endTime <= now;
          });
          
          setUserActivePosts(activePosts);
          setUserPastPosts(pastPosts);
          setAllRoomRequests(allRequests);
          setActiveRoomRequests(activeRequests);
          setPastRoomRequests(pastRequests);
        })
        .catch((err) => {
          console.error('Error fetching room data:', err);
        });
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleResourceChange = (resource: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedResources([...selectedResources, resource]);
    } else {
      setSelectedResources(selectedResources.filter(r => r !== resource));
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const username = localStorage.getItem('username');
    if (!username) {
      setError('User not logged in. Please log in first.');
      return;
    }

    // Validate that the room is in the user's schedule (skip for admins)
    if (!isAdmin) {
      const roomInSchedule = scheduleEntries.some(entry => 
        entry.room.toLowerCase() === formData.room.toLowerCase()
      );
      
      if (!roomInSchedule) {
        setError(`You can only post rooms that are in your schedule. Room "${formData.room}" is not found in your schedule. Please check your schedule or contact admin to add this room to your schedule.`);
        return;
      }

      // Check for schedule conflicts (skip for admins)
      const conflictCheck = await checkScheduleConflict(username, formData.date, formData.startTime, formData.endTime);
      if (conflictCheck.hasConflict) {
        setError(conflictCheck.message || 'You have a schedule conflict at this time. Please choose a different time or day.');
        return;
      }
    }

    const postData = {
      ...formData,
      postedBy: username,
      resources: selectedResources.join(', '), // Convert array to comma-separated string
      capacity: parseInt(formData.capacity), // Convert string to number
    };

    try {
      await createRoomPost(postData);
      setSuccess('Room post submitted successfully!');
      
      // Trigger notifications for users with matching room locations
      const currentUserId = parseInt(localStorage.getItem('userId') || '0');
      await notifyNewRoomPost(formData.room, formData.location, username, currentUserId);
      
      // Also notify admin
      const adminUserId = 1; // Admin user ID from bootstrap data
      await notifyRoomPost(adminUserId, formData.room, username, formData.location);
      
      setFormData({
        room: '',
        date: '',
        startTime: '',
        endTime: '',
        description: '',
        location: '',
        capacity: '',
        resources: ''
      });
      setSelectedResources([]);

          // Refresh user's room posts after submitting
          const userPosts = await getRoomPostsByUsername(username);
          setUserRoomPosts(userPosts);
          
          // Filter user's posts by active/past status
          const now = new Date();
          const activePosts = userPosts.filter(post => {
            const endTime = new Date(`${post.date}T${post.endTime}`);
            return endTime > now;
          });
          const pastPosts = userPosts.filter(post => {
            const endTime = new Date(`${post.date}T${post.endTime}`);
            return endTime <= now;
          });
          
          setUserActivePosts(activePosts);
          setUserPastPosts(pastPosts);
    } catch (err) {
      console.error('Error submitting room post:', err);
      setError('Failed to submit room post. Please try again.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteRoomPost(id);
      // Update user's room posts list
      setUserRoomPosts(userRoomPosts.filter(post => post.id !== id));
      setUserActivePosts(userActivePosts.filter(post => post.id !== id));
      setUserPastPosts(userPastPosts.filter(post => post.id !== id));
    } catch {
      setError('Failed to delete room post.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Room Post Management
          </h1>
          <p className="text-gray-600 text-lg">Submit and manage room availability posts</p>
        </div>

        {/* Alert Messages */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Side: Form Inputs */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-white">Submit Room Post</h2>
                {isAdmin && (
                  <p className="text-blue-100 text-sm mt-1">
                    Admin privileges: You can post any room, not limited to your schedule
                  </p>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="room" className="block text-sm font-semibold text-gray-700 mb-2">
                      Room Number {!isAdmin && '(From Your Schedule)'}
                    </label>
                    {isAdmin ? (
                      <input
                        type="text"
                        name="room"
                        placeholder="e.g., Room 101, Lab A-205"
                        value={formData.room}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 hover:bg-white"
                        required
                      />
                    ) : scheduleEntries.length > 0 ? (
                      <select
                        name="room"
                        value={formData.room}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 hover:bg-white"
                        required
                      >
                        <option value="">Select a room from your schedule</option>
                        {Array.from(new Set(scheduleEntries.map(entry => entry.room))).map(room => (
                          <option key={room} value={room}>{room}</option>
                        ))}
                      </select>
                    ) : (
                      <div className="w-full p-3 border border-red-300 rounded-xl bg-red-50">
                        <p className="text-red-600 text-sm">
                          No rooms found in your schedule. Please contact admin to add rooms to your schedule first.
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="capacity" className="block text-sm font-semibold text-gray-700 mb-2">
                      Capacity
                    </label>
                    <input
                      type="number"
                      name="capacity"
                      placeholder="e.g., 30"
                      value={formData.capacity}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 hover:bg-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="date" className="block text-sm font-semibold text-gray-700 mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 hover:bg-white"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="startTime" className="block text-sm font-semibold text-gray-700 mb-2">
                      Start Time
                    </label>
                    <input
                      type="time"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 hover:bg-white"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="endTime" className="block text-sm font-semibold text-gray-700 mb-2">
                      End Time
                    </label>
                    <input
                      type="time"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 hover:bg-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="location" className="block text-sm font-semibold text-gray-700 mb-2">
                    Location/Building
                  </label>
                  <input
                    type="text"
                    name="location"
                    placeholder="e.g., Building A, Floor 2"
                    value={formData.location}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 hover:bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Available Resources
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border border-gray-300 rounded-xl p-4 bg-gray-50">
                    {availableResources.map((resource) => (
                      <label key={resource} className="flex items-center space-x-2 text-sm hover:bg-white p-2 rounded-lg transition-colors">
                        <input
                          type="checkbox"
                          checked={selectedResources.includes(resource)}
                          onChange={(e) => handleResourceChange(resource, e.target.checked)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-gray-700">{resource}</span>
                      </label>
                    ))}
                  </div>
                  {selectedResources.length > 0 && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-200">
                      <p className="text-sm text-blue-800">
                        <strong>Selected:</strong> {selectedResources.join(', ')}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    placeholder="Describe the room or event details..."
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 hover:bg-white resize-none"
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  <span className="flex items-center justify-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Submit Room Post
                  </span>
                </button>
              </form>
            </div>
          </div>

          {/* Right Side: Display User's Room Posts */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800">Your Posted Rooms</h3>
                </div>
                <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                  {userRoomPosts.length} posts
                </div>
              </div>

              {/* Toggle Section */}
              <div className="mb-4">
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-700">View:</span>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setShowRoomRequests(false)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        !showRoomRequests
                          ? 'bg-blue-500 text-white shadow-md'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      My Room Posts
                    </button>
                    <button
                      onClick={() => setShowRoomRequests(true)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        showRoomRequests
                          ? 'bg-purple-500 text-white shadow-md'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Room Requests ({allRoomRequests.length})
                    </button>
                  </div>
                </div>
              </div>

              {/* Filter Section */}
              <div className="mb-6">
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-700">Filter:</span>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setFilterType('all')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        filterType === 'all'
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      All ({showRoomRequests ? allRoomRequests.length : userRoomPosts.length})
                    </button>
                    <button
                      onClick={() => setFilterType('active')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        filterType === 'active'
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Active ({showRoomRequests ? activeRoomRequests.length : userActivePosts.length})
                    </button>
                    <button
                      onClick={() => setFilterType('past')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        filterType === 'past'
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Past ({showRoomRequests ? pastRoomRequests.length : userPastPosts.length})
                    </button>
                  </div>
                </div>
              </div>

              {(showRoomRequests ? allRoomRequests : userRoomPosts).length === 0 ? (
                <div className="text-center py-16">
                  <div className="relative">
                    {/* Animated background elements */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-32 h-32 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full animate-pulse"></div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full animate-bounce"></div>
                    </div>
                    
                    {/* Main icon */}
                    <div className="relative z-10 w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                  </div>
                  
                  <h4 className="text-xl font-semibold text-gray-700 mb-2">No rooms posted yet</h4>
                  <p className="text-gray-500 mb-6 max-w-md mx-auto">
                    Start sharing your available rooms with the community! Your posts will appear here once you submit them.
                  </p>
                  
                  {/* Decorative elements */}
                  <div className="flex justify-center space-x-2 mb-6">
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
                    <p className="text-sm text-gray-600">
                      💡 <strong>Tip:</strong> Use the form on the left to post your first room and help others find available spaces!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                  {showRoomRequests ? (
                    // Show room requests
                    (filterType === 'all' ? allRoomRequests : 
                     filterType === 'active' ? activeRoomRequests : 
                     pastRoomRequests).map((request) => (
                      <div key={request.id} className="group p-5 border border-gray-200 rounded-xl hover:shadow-lg transition-all duration-300 bg-white">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center mb-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                              <div>
                                <h4 className="text-lg font-bold text-gray-800">{request.date}</h4>
                                <p className="text-sm text-gray-600">{request.startTime} - {request.endTime}</p>
                              </div>
                            </div>
                            
                            <div className="space-y-2 mb-4">
                              <div className="flex items-center text-sm text-gray-600">
                                <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                {request.location}
                              </div>
                              <div className="flex items-center text-sm text-gray-600">
                                <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.146-1.28-.423-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.146-1.28.423-1.857m0 0a5.002 5.002 0 019.154 0m-4.577-4.577a4 4 0 11-5.656 0 4 4 0 015.656 0z" />
                                </svg>
                                Capacity: {request.capacity} people
                              </div>
                              <div className="flex items-center text-sm text-gray-600">
                                <svg className="w-4 h-4 mr-2 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                                Resources: {request.resources}
                              </div>
                            </div>

                            <p className="text-gray-700 mb-4 text-sm">
                              {request.description}
                            </p>

                            <div className="flex justify-end">
                              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium">
                                Request #{request.id}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    // Show room posts
                    (filterType === 'all' ? userRoomPosts : 
                     filterType === 'active' ? userActivePosts : 
                     userPastPosts).map((post) => (
                    <div key={post.id} className="group p-5 border border-gray-200 rounded-xl hover:shadow-lg transition-all duration-300 bg-white">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center mb-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                            <div>
                              <h4 className="text-lg font-bold text-gray-800">{post.date}</h4>
                              <p className="text-sm text-gray-600">{post.startTime} - {post.endTime}</p>
                            </div>
                          </div>
                          
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center text-sm text-gray-600">
                              <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              {post.location}
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                              </svg>
                              Capacity: {post.capacity} people
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <svg className="w-4 h-4 mr-2 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                              </svg>
                              Resources: {post.resources}
                            </div>
                          </div>

                          <p className="text-gray-700 mb-4 text-sm">
                            {post.description || `${post.room} - Posted by ${post.postedBy}`}
                          </p>

                          <div className="flex justify-end">
                            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium">
                              Post #{post.id}
                            </span>
                          </div>
                        </div>

                        {post.postedBy === localStorage.getItem('username') && post.id && (
                          <button
                            onClick={() => handleDelete(post.id!)}
                            className="opacity-0 group-hover:opacity-100 bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-all duration-200 transform hover:scale-105"
                            title="Delete this post"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomPostForm;

import React, { useState, useEffect } from 'react';
import { 
  BuildingOfficeIcon, 
  CalendarIcon, 
  ClockIcon, 
  MapPinIcon,
  UsersIcon,
  FunnelIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { 
  fetchRoomPosts, 
  formatRoomTime,
  formatRoomDate,
  isRoomAvailable,
  getDetailedRoomStatus,
  bookRoom,
  deleteRoomPost,
  fetchRoomRequests,
  getRoomPostsByUsername,
  fetchBookedRooms
} from '../services/roomService';
import { createNotification } from '../services/notificationService';
import { getUserByUsername } from '../services/userService';
import { RoomPost } from '../types';

const BrowseAvailableRooms: React.FC = () => {
  const [roomPosts, setRoomPosts] = useState<RoomPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<RoomPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'active' | 'past'>('active');
  const [sortBy, setSortBy] = useState<'date' | 'room' | 'capacity'>('date');
  const [bookingLoading, setBookingLoading] = useState<number | null>(null);
  const [bookingMessage, setBookingMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  // Room request states
  const [roomRequests, setRoomRequests] = useState<any[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<any[]>([]);
  const [userRoomPosts, setUserRoomPosts] = useState<RoomPost[]>([]);
  const [showRequests, setShowRequests] = useState(false);
  const [allocationLoading, setAllocationLoading] = useState<number | null>(null);
  const [allocationMessage, setAllocationMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  // Booked rooms state
  const [bookedRooms, setBookedRooms] = useState<any[]>([]);
  
  // Date picker state
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [dateFilterType, setDateFilterType] = useState<'all' | 'specific' | 'week'>('all');
  const [selectedWeek, setSelectedWeek] = useState<Date>(new Date());
  
  // Get user role to determine what rooms to show
  const userRole = localStorage.getItem('role');
  const isAdmin = userRole === 'ADMIN';

  useEffect(() => {
    loadRoomPosts();
  }, []);

  useEffect(() => {
    filterAndSortPosts();
  }, [roomPosts, searchTerm, filterType, sortBy, bookedRooms, selectedDate, dateFilterType, selectedWeek]);

  useEffect(() => {
    filterAndSortRequests();
  }, [roomRequests, searchTerm, filterType, sortBy, userRoomPosts]);

  const loadRoomPosts = async () => {
    try {
      setLoading(true);
      const username = localStorage.getItem('username');
      
      const [posts, requests, userPosts, booked] = await Promise.all([
        fetchRoomPosts(),
        fetchRoomRequests(),
        username ? getRoomPostsByUsername(username) : Promise.resolve([]),
        fetchBookedRooms()
      ]);
      
      setRoomPosts(posts);
      setRoomRequests(requests);
      setUserRoomPosts(userPosts);
      setBookedRooms(booked);
    } catch (error) {
      console.error('Error loading room data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortPosts = () => {
    let filtered = [...roomPosts];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(post => 
        post.room.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.postedBy.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by date
    if (dateFilterType === 'specific' && selectedDate) {
      filtered = filtered.filter(post => {
        // Parse dates properly to avoid timezone issues
        const [postYear, postMonth, postDay] = post.date.split('-');
        const [filterYear, filterMonth, filterDay] = selectedDate.split('-');
        
        // Create dates in local timezone
        const postDate = new Date(parseInt(postYear), parseInt(postMonth) - 1, parseInt(postDay));
        const filterDate = new Date(parseInt(filterYear), parseInt(filterMonth) - 1, parseInt(filterDay));
        
        // Compare dates without time
        return postDate.toDateString() === filterDate.toDateString();
      });
    } else if (dateFilterType === 'week') {
      const startOfWeek = new Date(selectedWeek);
      const day = startOfWeek.getDay();
      const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
      startOfWeek.setDate(diff);
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      
      filtered = filtered.filter(post => {
        const [year, month, day] = post.date.split('-');
        const postDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        return postDate >= startOfWeek && postDate <= endOfWeek;
      });
    }

    // Filter out booked rooms
    filtered = filtered.filter(post => {
      const isBooked = bookedRooms.some(booked => 
        booked.room === post.room &&
        booked.date === post.date &&
        booked.startTime === post.startTime &&
        booked.endTime === post.endTime
      );
      return !isBooked;
    });

    // Filter by type (active/past) - Only show current/future rooms for all users
    const now = new Date();
    filtered = filtered.filter(post => {
      // Parse date string to avoid timezone issues
      const [year, month, day] = post.date.split('-');
      const roomDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      const endTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 
                              parseInt(post.endTime.split(':')[0]), 
                              parseInt(post.endTime.split(':')[1]));
      
      // Only show rooms that haven't ended yet
      return roomDate >= new Date(now.getFullYear(), now.getMonth(), now.getDate()) && now <= endTime;
    });

    // Admin can see past rooms if they specifically select 'past' filter
    if (isAdmin && filterType === 'past') {
      filtered = roomPosts.filter(post => {
        // Parse date string to avoid timezone issues
        const [year, month, day] = post.date.split('-');
        const roomDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        const endTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 
                                parseInt(post.endTime.split(':')[0]), 
                                parseInt(post.endTime.split(':')[1]));
        
        // Show only past rooms
        return roomDate < new Date(now.getFullYear(), now.getMonth(), now.getDate()) || now > endTime;
      });
    }

    // Sort posts
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'room':
          return a.room.localeCompare(b.room);
        case 'capacity':
          return b.capacity - a.capacity;
        default:
          return 0;
      }
    });

    setFilteredPosts(filtered);
  };

  const filterAndSortRequests = () => {
    let filtered = [...roomRequests];
    
    console.log('Filtering requests:', {
      totalRequests: roomRequests.length,
      bookedRooms: bookedRooms.length,
      userRoomPosts: userRoomPosts.length
    });

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(request => 
        request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.postedBy.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by capability to fulfill - Regular users only see requests they can actually fulfill
    if (!isAdmin) {
      // Filter requests to only show those that can be fulfilled by user's available rooms
      filtered = filtered.filter(request => {
        return userRoomPosts.some(room => 
          // Same date
          room.date === request.date &&
          // Time slot can accommodate the request
          room.startTime <= request.startTime &&
          room.endTime >= request.endTime &&
          // Capacity is sufficient
          room.capacity >= request.capacity &&
          // Location matches (exact or building-level matching)
          (room.location.toLowerCase() === request.location.toLowerCase() ||
           // Building-level matching - both must have building info
           (room.location.split(',')[0].toLowerCase() === request.location.split(',')[0].toLowerCase() &&
            room.location.split(',')[0].length > 0 &&
            request.location.split(',')[0].length > 0))
        );
      });
    }

    // Filter out allocated/fulfilled requests
    filtered = filtered.filter(request => {
      // Check if this request has been allocated by checking if there's a booked room for it
      const isAllocated = bookedRooms.some(booked => 
        booked.date === request.date &&
        booked.startTime === request.startTime &&
        booked.endTime === request.endTime &&
        booked.bookedBy === request.postedBy && // The person who made the request
        booked.fulfilledRequest === true
      );
      
      // Debug logging
      if (isAllocated) {
        console.log('Filtering out allocated request:', {
          requestId: request.id,
          requestBy: request.postedBy,
          requestDate: request.date,
          requestTime: `${request.startTime}-${request.endTime}`,
          matchingBooking: bookedRooms.find(booked => 
            booked.date === request.date &&
            booked.startTime === request.startTime &&
            booked.endTime === request.endTime &&
            booked.bookedBy === request.postedBy &&
            booked.fulfilledRequest === true
          )
        });
      }
      
      return !isAllocated;
    });

    // Filter by type (active/past) - Regular users only see current/future requests
    if (!isAdmin) {
      filtered = filtered.filter(request => {
        const now = new Date();
        
        // Parse date string to avoid timezone issues
        const [year, month, day] = request.date.split('-');
        const requestDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        const endTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 
                                parseInt(request.endTime.split(':')[0]), 
                                parseInt(request.endTime.split(':')[1]));
        
        // Request is available if:
        // 1. The request date is in the future, OR
        // 2. The request date is today AND the current time is before the request's end time
        const isFutureDate = requestDate > new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const isTodayAndNotEnded = requestDate.toDateString() === now.toDateString() && now < endTime;
        
        return isFutureDate || isTodayAndNotEnded;
      });
    } else {
      // Admin can see all requests, but can filter by active/past
      if (filterType === 'active') {
        filtered = filtered.filter(request => {
          const now = new Date();
          
          // Parse date string to avoid timezone issues
          const [year, month, day] = request.date.split('-');
          const requestDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          const endTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 
                                  parseInt(request.endTime.split(':')[0]), 
                                  parseInt(request.endTime.split(':')[1]));
          
          // Request is active if:
          // 1. The request date is in the future, OR
          // 2. The request date is today AND the current time is before the request's end time
          const isFutureDate = requestDate > new Date(now.getFullYear(), now.getMonth(), now.getDate());
          const isTodayAndNotEnded = requestDate.toDateString() === now.toDateString() && now < endTime;
          
          return isFutureDate || isTodayAndNotEnded;
        });
      } else if (filterType === 'past') {
        filtered = filtered.filter(request => {
          const now = new Date();
          
          // Parse date string to avoid timezone issues
          const [year, month, day] = request.date.split('-');
          const requestDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          const endTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 
                                  parseInt(request.endTime.split(':')[0]), 
                                  parseInt(request.endTime.split(':')[1]));
          
          // Request is past if:
          // 1. The request date is in the past, OR
          // 2. The request date is today AND the current time is after the request's end time
          const isPastDate = requestDate < new Date(now.getFullYear(), now.getMonth(), now.getDate());
          const isTodayAndEnded = requestDate.toDateString() === now.toDateString() && now > endTime;
          
          return isPastDate || isTodayAndEnded;
        });
      }
    }

    // Sort requests
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'room':
          return a.location.localeCompare(b.location);
        case 'capacity':
          return b.capacity - a.capacity;
        default:
          return 0;
      }
    });

    setFilteredRequests(filtered);
  };

  const getRoomStatus = (post: RoomPost) => {
    return getDetailedRoomStatus(post);
  };

  const getCapacityStatus = (capacity: number) => {
    if (capacity >= 30) return { status: 'large', color: 'bg-blue-100 text-blue-800' };
    if (capacity >= 20) return { status: 'medium', color: 'bg-yellow-100 text-yellow-800' };
    return { status: 'small', color: 'bg-red-100 text-red-800' };
  };

  const handleBookRoom = async (roomPost: RoomPost) => {
    const currentUser = localStorage.getItem('username');
    if (!currentUser) {
      setBookingMessage({ type: 'error', text: 'Please log in to book a room.' });
      return;
    }

    // Check if user is trying to book their own room
    if (currentUser === roomPost.postedBy) {
      setBookingMessage({ type: 'error', text: 'You cannot book your own room.' });
      setTimeout(() => setBookingMessage(null), 3000);
      return;
    }

    try {
      setBookingLoading(roomPost.id || 0);
      setBookingMessage(null);

      const bookingData = {
        room: roomPost.room,
        date: roomPost.date,
        startTime: roomPost.startTime,
        endTime: roomPost.endTime,
        location: roomPost.location,
        capacity: parseInt(roomPost.capacity?.toString() || '0'),
        resources: roomPost.resources,
        bookedBy: currentUser,
        postedBy: roomPost.postedBy,
        description: `Booked room: ${roomPost.room} for ${roomPost.date} from ${roomPost.startTime} to ${roomPost.endTime}`
      };

      console.log('Sending booking data:', bookingData);
      await bookRoom(bookingData);
      const formattedDate = formatRoomDate(roomPost.date);
      setBookingMessage({ type: 'success', text: `Successfully booked ${roomPost.room} for ${formattedDate}!` });
      
      // Remove the booked room from room posts
      setRoomPosts(prev => prev.filter(post => post.id !== roomPost.id));
      
      // Refresh room posts to ensure consistency
      await loadRoomPosts();
      
    } catch (error) {
      console.error('Error booking room:', error);
      setBookingMessage({ type: 'error', text: 'Failed to book room. Please try again.' });
    } finally {
      setBookingLoading(null);
      // Clear message after 3 seconds
      setTimeout(() => setBookingMessage(null), 3000);
    }
  };

  const handleDeleteRoom = async (roomPost: RoomPost) => {
    if (!window.confirm(`Are you sure you want to delete the room post for ${roomPost.room} on ${roomPost.date}?`)) {
      return;
    }

    try {
      setBookingLoading(roomPost.id || 0);
      setBookingMessage(null);

      await deleteRoomPost(roomPost.id || 0);
      setBookingMessage({ type: 'success', text: `Successfully deleted room post for ${roomPost.room}!` });
      
      // Refresh room posts to update the list
      await loadRoomPosts();
      
    } catch (error) {
      console.error('Error deleting room:', error);
      setBookingMessage({ type: 'error', text: 'Failed to delete room post. Please try again.' });
    } finally {
      setBookingLoading(null);
      // Clear message after 3 seconds
      setTimeout(() => setBookingMessage(null), 3000);
    }
  };

  const handleAllocateRoom = async (request: any) => {
    const currentUser = localStorage.getItem('username');
    if (!currentUser) {
      setAllocationMessage({ type: 'error', text: 'Please log in to allocate a room.' });
      return;
    }

    // Find a matching room from user's posts
    const matchingRoom = userRoomPosts.find(room => 
      room.date === request.date &&
      room.startTime <= request.startTime &&
      room.endTime >= request.endTime &&
      room.capacity >= request.capacity &&
      // Location matches (exact or building-level matching)
      (room.location.toLowerCase() === request.location.toLowerCase() ||
       // Building-level matching - both must have building info
       (room.location.split(',')[0].toLowerCase() === request.location.split(',')[0].toLowerCase() &&
        room.location.split(',')[0].length > 0 &&
        request.location.split(',')[0].length > 0))
    );

    if (!matchingRoom) {
      // Check if user has any rooms posted at all
      if (userRoomPosts.length === 0) {
        setAllocationMessage({ 
          type: 'error', 
          text: 'You need to post a room first before you can allocate it to fulfill requests. Go to "Post Room" to add your rooms.' 
        });
      } else {
        // Check what's missing for better feedback
        const dateMatch = userRoomPosts.some(room => room.date === request.date);
        const locationMatch = userRoomPosts.some(room => 
          // Location matches (exact or building-level matching)
          (room.location.toLowerCase() === request.location.toLowerCase() ||
           // Building-level matching - both must have building info
           (room.location.split(',')[0].toLowerCase() === request.location.split(',')[0].toLowerCase() &&
            room.location.split(',')[0].length > 0 &&
            request.location.split(',')[0].length > 0))
        );
        
        let feedbackMessage = 'No room matches this request. ';
        if (!dateMatch) {
          feedbackMessage += `You don't have any rooms posted for ${request.date}. `;
        }
        if (!locationMatch) {
          feedbackMessage += `You don't have rooms in ${request.location}. `;
        }
        feedbackMessage += 'Check your posted rooms or post a new one.';
        
        setAllocationMessage({ type: 'error', text: feedbackMessage });
      }
      
      setTimeout(() => setAllocationMessage(null), 5000);
      return;
    }

    try {
      setAllocationLoading(request.id);
      setAllocationMessage(null);

      // Create a booking for the requester with fulfilledRequest flag
      const bookingData = {
        room: matchingRoom.room,
        date: request.date,
        startTime: request.startTime,
        endTime: request.endTime,
        location: matchingRoom.location,
        capacity: parseInt(matchingRoom.capacity?.toString() || '0'),
        resources: matchingRoom.resources || '',
        bookedBy: request.postedBy,
        postedBy: currentUser,
        description: `Room allocated for: ${request.description}`,
        fulfilledRequest: true // Mark this booking as a fulfilled request
      };

      // Validate booking data before sending
      if (!bookingData.room || !bookingData.date || !bookingData.startTime || !bookingData.endTime || !bookingData.bookedBy) {
        setAllocationMessage({ 
          type: 'error', 
          text: 'Invalid booking data. Missing required fields.' 
        });
        return;
      }

      console.log('Sending allocation data:', bookingData);
      await bookRoom(bookingData);
      setAllocationMessage({ type: 'success', text: `Successfully allocated ${matchingRoom.room} to ${request.postedBy}!` });
      
      // Send notification to the allocated user (optional - don't block room allocation if this fails)
      try {
        console.log('Attempting to get user by username:', request.postedBy);
        const allocatedUser = await getUserByUsername(request.postedBy);
        console.log('Found user:', allocatedUser);
        
        await createNotification({
          userId: allocatedUser.id,
          title: 'Room Request Fulfilled!',
          message: `${currentUser} has allocated ${matchingRoom.room} for your request: ${request.description}. Check "My Booked Rooms" to view or decline it.`,
          type: 'SUCCESS',
          read: false,
          timestamp: new Date().toISOString()
        });
        console.log('Notification sent successfully');
      } catch (notificationError) {
        console.warn('Failed to send notification (this is optional):', notificationError);
        // Don't throw the error - room allocation should still succeed
      }

      // Send notification to the room owner (optional - don't block room allocation if this fails)
      try {
        console.log('Attempting to get room owner by username:', matchingRoom.postedBy);
        const roomOwner = await getUserByUsername(matchingRoom.postedBy);
        console.log('Found room owner:', roomOwner);
        
        await createNotification({
          userId: roomOwner.id,
          title: 'Your Room Was Booked!',
          message: `${currentUser} has allocated your room ${matchingRoom.room} to fulfill a request by ${request.postedBy}. The booking is for ${request.date} at ${request.startTime}-${request.endTime}.`,
          type: 'INFO',
          read: false,
          timestamp: new Date().toISOString()
        });
        console.log('Room owner notification sent successfully');
      } catch (notificationError) {
        console.warn('Failed to send room owner notification (this is optional):', notificationError);
        // Don't throw the error - room allocation should still succeed
      }
      
      // Remove the allocated room from room posts
      setRoomPosts(prev => prev.filter(post => post.id !== matchingRoom.id));
      
      // Remove the fulfilled request from room requests
      setRoomRequests(prev => {
        const filtered = prev.filter(req => req.id !== request.id);
        console.log('Removing request from list:', {
          requestId: request.id,
          requestBy: request.postedBy,
          beforeCount: prev.length,
          afterCount: filtered.length
        });
        return filtered;
      });
      
      // Refresh only room posts and booked rooms to ensure consistency
      // Don't reload room requests since we just updated them locally
      try {
        const [posts, booked] = await Promise.all([
          fetchRoomPosts(),
          fetchBookedRooms()
        ]);
        setRoomPosts(posts);
        setBookedRooms(booked);
      } catch (error) {
        console.error('Error refreshing room data:', error);
      }
      
    } catch (error: any) {
      console.error('Error allocating room:', error);
      
      // Provide more specific error messages
      let errorMessage = 'Failed to allocate room. Please try again.';
      
      if (error.response?.data?.message) {
        errorMessage = `Failed to allocate room: ${error.response.data.message}`;
      } else if (error.response?.status === 400) {
        errorMessage = 'Invalid room allocation data. Please check your room details.';
      } else if (error.response?.status === 404) {
        errorMessage = 'Room or user not found. Please refresh and try again.';
      } else if (error.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      }
      
      setAllocationMessage({ type: 'error', text: errorMessage });
    } finally {
      setAllocationLoading(null);
      // Clear message after 3 seconds
      setTimeout(() => setAllocationMessage(null), 3000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">
            {isAdmin ? 'Browse All Rooms' : 'Browse Available Rooms'}
          </h1>
          <p className="text-lg text-gray-600">
            {isAdmin 
              ? 'View and manage all room posts (past, present, and future)' 
              : 'Find and book current and future rooms for your classes and events'
            }
          </p>
        </div>

        {/* Booking/Allocation Messages */}
        {(bookingMessage || allocationMessage) && (
          <div className={`mb-6 p-4 rounded-lg border ${
            (bookingMessage || allocationMessage)?.type === 'success' 
              ? 'bg-green-50 border-green-200 text-green-800' 
              : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <span className="mr-2">
                  {(bookingMessage || allocationMessage)?.type === 'success' ? '✅' : '❌'}
                </span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">
                  {(bookingMessage || allocationMessage)?.text}
                </p>
              </div>
              <div className="ml-3 flex-shrink-0">
                <button
                  type="button"
                  className={`inline-flex rounded-md p-1.5 ${
                    (bookingMessage || allocationMessage)?.type === 'success'
                      ? 'text-green-500 hover:bg-green-100'
                      : 'text-red-500 hover:bg-red-100'
                  } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-green-50 focus:ring-green-600`}
                  onClick={() => {
                    setBookingMessage(null);
                    setAllocationMessage(null);
                  }}
                >
                  <span className="sr-only">Dismiss</span>
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toggle Section */}
        <div className="mb-6">
          <div className="flex items-center justify-center space-x-4">
            <span className="text-sm font-medium text-gray-700">View:</span>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowRequests(false)}
                className={`px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  !showRequests
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Available Rooms
              </button>
              <button
                onClick={() => setShowRequests(true)}
                className={`px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  showRequests
                    ? 'bg-purple-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Room Requests
              </button>
            </div>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search rooms, locations, or instructors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2">
              {isAdmin && (
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    filterType === 'all'
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All ({showRequests ? roomRequests.length : roomPosts.length})
                </button>
              )}
              <button
                onClick={() => setFilterType('active')}
                className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  filterType === 'active'
                    ? 'bg-green-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {showRequests ? 'Active' : (isAdmin ? 'Available' : 'Current')} ({showRequests ? roomRequests.filter(req => {
                  const now = new Date();
                  const requestDateTime = new Date(`${req.date}T${req.endTime}`);
                  return requestDateTime > now;
                }).length : roomPosts.filter(isRoomAvailable).length})
              </button>
              {isAdmin && (
                <button
                  onClick={() => setFilterType('past')}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    filterType === 'past'
                      ? 'bg-orange-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Past ({showRequests ? roomRequests.filter(req => {
                    const now = new Date();
                    const requestDateTime = new Date(`${req.date}T${req.endTime}`);
                    return requestDateTime <= now;
                  }).length : roomPosts.filter(post => !isRoomAvailable(post)).length})
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <FunnelIcon className="w-5 h-5 text-gray-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'room' | 'capacity')}
                className="px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="date">Sort by Date</option>
                <option value="room">Sort by Room</option>
                <option value="capacity">Sort by Capacity</option>
              </select>
            </div>

            {/* Date Filter Controls */}
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-gray-500" />
              <select
                value={dateFilterType}
                onChange={(e) => {
                  setDateFilterType(e.target.value as 'all' | 'specific' | 'week');
                  if (e.target.value === 'all') {
                    setSelectedDate('');
                  }
                }}
                className="px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="all">All Dates</option>
                <option value="specific">Specific Date</option>
                <option value="week">This Week</option>
              </select>
              
              {dateFilterType === 'specific' && (
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                />
              )}
              
              {dateFilterType === 'week' && (
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={selectedWeek.toISOString().split('T')[0]}
                    onChange={(e) => setSelectedWeek(new Date(e.target.value))}
                    className="px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  />
                  <button
                    onClick={() => {
                      const newWeek = new Date(selectedWeek);
                      newWeek.setDate(selectedWeek.getDate() - 7);
                      setSelectedWeek(newWeek);
                    }}
                    className="px-2 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    ←
                  </button>
                  <button
                    onClick={() => {
                      const newWeek = new Date(selectedWeek);
                      newWeek.setDate(selectedWeek.getDate() + 7);
                      setSelectedWeek(newWeek);
                    }}
                    className="px-2 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing <span className="font-semibold text-gray-900">{showRequests ? filteredRequests.length : filteredPosts.length}</span> {showRequests ? 'request' : 'room'}{showRequests ? (filteredRequests.length !== 1 ? 's' : '') : (filteredPosts.length !== 1 ? 's' : '')}
            {searchTerm && (
              <span> for "<span className="font-semibold text-blue-600">{searchTerm}</span>"</span>
            )}
          </p>
        </div>

        {/* Content Grid */}
        {showRequests ? (
          // Room Requests Section
          filteredRequests.length === 0 ? (
            <div className="text-center py-16">
              <div className="relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full animate-pulse"></div>
                </div>
                <div className="relative z-10 w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
              <h4 className="text-xl font-semibold text-gray-700 mb-2">No room requests found</h4>
              <p className="text-gray-500 mb-4 max-w-md mx-auto">
                {!isAdmin ? (
                  <>
                    No room requests found that you can fulfill. You can only see requests that match your available rooms in terms of date, time, capacity, and location.
                    {userRoomPosts.length > 0 ? (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-800 font-medium mb-2">Your available rooms:</p>
                        <div className="text-sm text-blue-700 space-y-1">
                          {userRoomPosts.slice(0, 3).map((post, index) => (
                            <div key={index}>
                              {post.room} at {post.location} ({post.date}, {formatRoomTime(post.startTime, post.endTime)})
                            </div>
                          ))}
                          {userRoomPosts.length > 3 && (
                            <div className="text-blue-600 font-medium">
                              +{userRoomPosts.length - 3} more rooms
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <p className="text-sm text-yellow-800 font-medium mb-1">No rooms posted yet</p>
                        <p className="text-sm text-yellow-700">
                          You need to post rooms first to see requests you can fulfill. Go to "Post Room" to add your rooms.
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  'No room requests match your current filters. Try adjusting your search or filter criteria.'
                )}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRequests.map((request) => (
                <div key={request.id} className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 overflow-hidden">
                  {/* Request Header */}
                  <div className="p-6 pb-4">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mr-3">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">Room Request</h3>
                          <p className="text-sm text-gray-500">by {request.postedBy}</p>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-700 mb-4 line-clamp-2">{request.description}</p>

                    {/* Request Details */}
                    <div className="space-y-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <CalendarIcon className="w-4 h-4 mr-2 text-blue-500" />
                        <span>{formatRoomDate(request.date)}</span>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <ClockIcon className="w-4 h-4 mr-2 text-green-500" />
                        <span>{formatRoomTime(request.startTime, request.endTime)}</span>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPinIcon className="w-4 h-4 mr-2 text-purple-500" />
                        <span>{request.location}</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-sm text-gray-600">
                          <UsersIcon className="w-4 h-4 mr-2 text-orange-500" />
                          <span>{request.capacity} people</span>
                        </div>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          Request #{request.id}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Resources */}
                  {request.resources && (
                    <div className="px-6 pb-4">
                      <div className="flex flex-wrap gap-2">
                        {request.resources.split(', ').slice(0, 3).map((resource: string, index: number) => (
                          <span key={index} className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs font-medium">
                            {resource}
                          </span>
                        ))}
                        {request.resources.split(', ').length > 3 && (
                          <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs font-medium">
                            +{request.resources.split(', ').length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Button */}
                  <div className="px-6 pb-6">
                    <button
                      onClick={() => handleAllocateRoom(request)}
                      className={`w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300 ${
                        allocationLoading === request.id
                          ? 'bg-gray-400 text-white cursor-not-allowed'
                          : 'bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                      }`}
                      disabled={allocationLoading === request.id}
                    >
                      {allocationLoading === request.id ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Allocating...
                        </div>
                      ) : (
                        'Allocate My Room'
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          // Room Posts Section
          filteredPosts.length === 0 ? (
          <div className="text-center py-16">
            <div className="relative">
              {/* Animated background elements */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full animate-pulse"></div>
              </div>
              
              {/* Main icon */}
              <div className="relative z-10 w-20 h-20 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <BuildingOfficeIcon className="w-10 h-10 text-white" />
              </div>
            </div>
            
            <h4 className="text-xl font-semibold text-gray-700 mb-2">No rooms found</h4>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              {searchTerm 
                ? `No rooms match your search for "${searchTerm}". Try adjusting your search terms.`
                : filterType === 'active' 
                  ? "No available rooms at the moment. Check back later or browse past rooms."
                  : "No past room bookings found."
              }
            </p>
            
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-300"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => {
              const roomStatus = getRoomStatus(post);
              const capacityStatus = getCapacityStatus(post.capacity);
              
              return (
                <div key={post.id} className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 overflow-hidden">
                  {/* Room Header */}
                  <div className="p-6 pb-4">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mr-3">
                          <BuildingOfficeIcon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{post.room}</h3>
                          <p className="text-sm text-gray-500">by {post.postedBy}</p>
                        </div>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roomStatus.color}`}>
                        {roomStatus.icon} {roomStatus.status}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-gray-700 mb-4 line-clamp-2">{post.description}</p>

                    {/* Room Details */}
                    <div className="space-y-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <CalendarIcon className="w-4 h-4 mr-2 text-blue-500" />
                        <span>{formatRoomDate(post.date)}</span>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <ClockIcon className="w-4 h-4 mr-2 text-green-500" />
                        <span>{formatRoomTime(post.startTime, post.endTime)}</span>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPinIcon className="w-4 h-4 mr-2 text-purple-500" />
                        <span>{post.location}</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-sm text-gray-600">
                          <UsersIcon className="w-4 h-4 mr-2 text-orange-500" />
                          <span>{post.capacity} people</span>
                        </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${capacityStatus.color}`}>
                          {capacityStatus.status} room
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Resources */}
                  {post.resources && (
                    <div className="px-6 pb-4">
                      <div className="flex flex-wrap gap-2">
                        {post.resources.split(', ').slice(0, 3).map((resource: string, index: number) => (
                          <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                            {resource}
                          </span>
                        ))}
                        {post.resources.split(', ').length > 3 && (
                          <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs font-medium">
                            +{post.resources.split(', ').length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Button */}
                  <div className="px-6 pb-6">
                    {(() => {
                      const currentUser = localStorage.getItem('username');
                      const isOwnRoom = currentUser === post.postedBy;
                      const canBook = roomStatus.status === 'available' && !isOwnRoom;
                      
                      // Admin users see "Remove This Room" button
                      if (isAdmin) {
                        return (
                          <button
                            onClick={() => handleDeleteRoom(post)}
                            className="w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105"
                            disabled={bookingLoading === post.id}
                          >
                            {bookingLoading === post.id ? (
                              <div className="flex items-center justify-center">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Removing...
                              </div>
                            ) : (
                              'Remove This Room'
                            )}
                          </button>
                        );
                      }
                      
                      // Regular users see "Book This Room" button
                      return (
                        <button
                          onClick={() => handleBookRoom(post)}
                          className={`w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300 ${
                            canBook
                              ? 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          }`}
                          disabled={!canBook || bookingLoading === post.id}
                        >
                          {bookingLoading === post.id ? (
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Booking...
                            </div>
                          ) : (
                            isOwnRoom ? 'Your Room' : 
                            roomStatus.status === 'available' ? 'Book This Room' : roomStatus.message
                          )}
                        </button>
                      );
                    })()}
                  </div>
                </div>
              );
            })}
          </div>
        )
        )}

        {/* Load More Button (if needed) */}
        {((showRequests && filteredRequests.length > 0 && filteredRequests.length >= 9) || 
          (!showRequests && filteredPosts.length > 0 && filteredPosts.length >= 9)) && (
          <div className="text-center mt-8">
            <button className="bg-white hover:bg-gray-50 text-gray-700 font-semibold py-3 px-8 rounded-xl border border-gray-300 transition-all duration-300 shadow-lg hover:shadow-xl">
              Load More {showRequests ? 'Requests' : 'Rooms'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BrowseAvailableRooms;


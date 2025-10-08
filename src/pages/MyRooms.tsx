import React, { useState, useEffect } from 'react';
import { 
  BuildingOfficeIcon, 
  CalendarIcon, 
  ClockIcon, 
  MapPinIcon,
  UsersIcon,
  AcademicCapIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { getRoomPostsByUsername, formatRoomDate, formatRoomTime, deleteRoomPost } from '../services/roomService';
import { RoomPost } from '../types';

const MyRooms: React.FC = () => {
  const [roomPosts, setRoomPosts] = useState<RoomPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'active' | 'past'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'room' | 'location'>('date');
  const [releasingRoom, setReleasingRoom] = useState<number | null>(null);
  const username = localStorage.getItem('username');

  useEffect(() => {
    loadMyRooms();
  }, []);

  const loadMyRooms = async () => {
    if (!username) {
      setError('User not logged in.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const rooms = await getRoomPostsByUsername(username);
      setRoomPosts(rooms);
    } catch (err) {
      console.error('Error fetching my rooms:', err);
      setError('Failed to load your rooms.');
    } finally {
      setLoading(false);
    }
  };

  const isRoomActive = (room: RoomPost): boolean => {
    const now = new Date();
    const roomDate = new Date(room.date);
    const endTime = new Date(`${room.date}T${room.endTime}`);
    
    // Room is active if:
    // 1. The room date is in the future, OR
    // 2. The room date is today AND the current time is before the room's end time
    const isFutureDate = roomDate > new Date(now.toDateString());
    const isTodayAndNotEnded = roomDate.toDateString() === now.toDateString() && now < endTime;
    
    return isFutureDate || isTodayAndNotEnded;
  };

  const handleReleaseRoom = async (roomId: number, roomName: string, date: string) => {
    if (!confirm(`Are you sure you want to release room ${roomName} for ${date}? This will make the room available for others to book.`)) {
      return;
    }

    try {
      setReleasingRoom(roomId);
      setError('');
      
      await deleteRoomPost(roomId);
      setSuccess(`Room ${roomName} has been released for ${date} and is now available for others to book.`);
      
      // Reload the rooms list
      await loadMyRooms();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error releasing room:', err);
      setError('Failed to release room. Please try again.');
      setTimeout(() => setError(''), 3000);
    } finally {
      setReleasingRoom(null);
    }
  };

  const filteredRooms = roomPosts.filter(room => {
    switch (filterType) {
      case 'active':
        return isRoomActive(room);
      case 'past':
        return !isRoomActive(room);
      default:
        return true;
    }
  }).sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      case 'room':
        return a.room.localeCompare(b.room);
      case 'location':
        return a.location.localeCompare(b.location);
      default:
        return 0;
    }
  });

  const activeRooms = roomPosts.filter(isRoomActive);
  const pastRooms = roomPosts.filter(room => !isRoomActive(room));

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">{error}</div>
          <button 
            onClick={loadMyRooms}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            My Rooms
          </h1>
          <p className="text-gray-600 text-lg">View your posted rooms and class schedule</p>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-4 rounded-lg border bg-green-50 border-green-200 text-green-800">
            <div className="flex items-center">
              <span className="mr-2">✅</span>
              {success}
            </div>
          </div>
        )}
        
        {error && (
          <div className="mb-6 p-4 rounded-lg border bg-red-50 border-red-200 text-red-800">
            <div className="flex items-center">
              <span className="mr-2">❌</span>
              {error}
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-xl mr-4">
                <BuildingOfficeIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{roomPosts.length}</p>
                <p className="text-gray-600">Total Rooms</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-xl mr-4">
                <CalendarIcon className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{activeRooms.length}</p>
                <p className="text-gray-600">Active Rooms</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-gray-100 rounded-xl mr-4">
                <ClockIcon className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{pastRooms.length}</p>
                <p className="text-gray-600">Past Rooms</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filter and Sort Controls */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">Filter:</span>
              <div className="flex space-x-2">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    filterType === 'all'
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All ({roomPosts.length})
                </button>
                <button
                  onClick={() => setFilterType('active')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    filterType === 'active'
                      ? 'bg-green-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Active ({activeRooms.length})
                </button>
                <button
                  onClick={() => setFilterType('past')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    filterType === 'past'
                      ? 'bg-orange-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Past ({pastRooms.length})
                </button>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'room' | 'location')}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="date">Date</option>
                <option value="room">Room Number</option>
                <option value="location">Location</option>
              </select>
            </div>
          </div>
        </div>

        {/* Rooms List */}
        {filteredRooms.length === 0 ? (
          <div className="text-center py-16">
            <div className="relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full animate-pulse"></div>
              </div>
              <div className="relative z-10 w-20 h-20 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <BuildingOfficeIcon className="w-10 h-10 text-white" />
              </div>
            </div>
            <h4 className="text-xl font-semibold text-gray-700 mb-2">No rooms found</h4>
            <p className="text-gray-500">
              {filterType === 'all' 
                ? "You haven't posted any rooms yet. Go to 'Post Room' to add your first room."
                : filterType === 'active'
                  ? "You don't have any active rooms at the moment."
                  : "You don't have any past rooms."
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <div 
                key={room.id} 
                className={`group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border overflow-hidden ${
                  isRoomActive(room)
                    ? 'border-green-200 hover:border-green-300'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {/* Room Header */}
                <div className="p-6 pb-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-3 ${
                        isRoomActive(room)
                          ? 'bg-gradient-to-r from-green-500 to-emerald-600'
                          : 'bg-gradient-to-r from-blue-500 to-indigo-600'
                      }`}>
                        <AcademicCapIcon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{room.room}</h3>
                        <p className="text-sm text-gray-500">Posted by you</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      isRoomActive(room)
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {isRoomActive(room) ? '🟢 Active' : '⏰ Past'}
                    </span>
                  </div>

                  {/* Class Schedule Info */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 mb-4">
                    <h4 className="text-sm font-semibold text-blue-800 mb-2 flex items-center">
                      <CalendarIcon className="w-4 h-4 mr-1" />
                      Class Schedule
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center text-sm text-blue-700">
                        <CalendarIcon className="w-4 h-4 mr-2" />
                        <span>{formatRoomDate(room.date)}</span>
                      </div>
                      <div className="flex items-center text-sm text-blue-700">
                        <ClockIcon className="w-4 h-4 mr-2" />
                        <span>{formatRoomTime(room.startTime, room.endTime)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Room Details */}
                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPinIcon className="w-4 h-4 mr-2 text-purple-500" />
                      <span className="font-medium">{room.location}</span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600">
                      <UsersIcon className="w-4 h-4 mr-2 text-orange-500" />
                      <span>Capacity: {room.capacity} people</span>
                    </div>
                  </div>
                </div>

                {/* Resources */}
                {room.resources && (
                  <div className="px-6 pb-4">
                    <div className="flex flex-wrap gap-2">
                      {room.resources.split(', ').slice(0, 3).map((resource, index) => (
                        <span 
                          key={index} 
                          className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium"
                        >
                          {resource}
                        </span>
                      ))}
                      {room.resources.split(', ').length > 3 && (
                        <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs font-medium">
                          +{room.resources.split(', ').length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Description */}
                {room.description && (
                  <div className="px-6 pb-4">
                    <p className="text-sm text-gray-700 line-clamp-2">{room.description}</p>
                  </div>
                )}

                {/* Release Room Button */}
                {isRoomActive(room) && (
                  <div className="px-6 pb-6">
                    <button
                      onClick={() => handleReleaseRoom(room.id!, room.room, formatRoomDate(room.date))}
                      disabled={releasingRoom === room.id}
                      className={`w-full flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        releasingRoom === room.id
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-orange-100 text-orange-700 hover:bg-orange-200 border border-orange-300'
                      }`}
                    >
                      {releasingRoom === room.id ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-600 mr-2"></div>
                          Releasing...
                        </>
                      ) : (
                        <>
                          <XMarkIcon className="w-4 h-4 mr-2" />
                          Release Room for This Day
                        </>
                      )}
                    </button>
                    <p className="text-xs text-orange-600 mt-1 text-center">
                      This will make the room available for others to book on {formatRoomDate(room.date)}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRooms;

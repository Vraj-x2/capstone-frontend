import React, { useEffect, useState } from 'react';
import { getBookedRoomsByUsername, deleteBookedRoom, formatRoomDate, formatRoomTime } from '../services/roomService';
import { BookedRoom } from '../types';
import { 
  BuildingOfficeIcon, 
  CalendarIcon, 
  ClockIcon, 
  MapPinIcon,
  UsersIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const MyBookedRooms: React.FC = () => {
  const [bookedRooms, setBookedRooms] = useState<BookedRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'regular' | 'fulfilled'>('all');
  const username = localStorage.getItem('username');

  useEffect(() => {
    const fetchBookedRooms = async () => {
      if (!username) {
        setError('User not logged in.');
        setLoading(false);
        return;
      }
      try {
        const rooms = await getBookedRoomsByUsername(username);
        setBookedRooms(rooms);
      } catch (err) {
        console.error('Error fetching booked rooms:', err);
        setError('Failed to load booked rooms.');
      } finally {
        setLoading(false);
      }
    };
    fetchBookedRooms();
  }, [username]);

  const handleDelete = async (id: number, isFulfilledRequest: boolean) => {
    const confirmMessage = isFulfilledRequest 
      ? 'Are you sure you want to decline this allocated room?' 
      : 'Are you sure you want to remove this booking?';
    
    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      await deleteBookedRoom(id);
      setBookedRooms((prevRooms) => prevRooms.filter((room) => room.id !== id));
      setSuccess(isFulfilledRequest ? 'Fulfilled request declined successfully!' : 'Booking removed successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error deleting room:', err);
      setError('Failed to delete the booked room.');
      setTimeout(() => setError(''), 3000);
    }
  };

  const regularBookings = bookedRooms.filter(room => !room.fulfilledRequest);
  const fulfilledRequests = bookedRooms.filter(room => room.fulfilledRequest);

  const displayedRooms = filterType === 'all' 
    ? bookedRooms 
    : filterType === 'regular' 
      ? regularBookings 
      : fulfilledRequests;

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
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            My Booked Rooms
          </h1>
          <p className="text-gray-600 text-lg">View and manage your room bookings and fulfilled requests</p>
        </div>

        {/* Alert Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
            <div className="flex-shrink-0">
              <XMarkIcon className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-5 w-5 text-green-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-800">{success}</p>
            </div>
          </div>
        )}

        {/* Filter Section */}
        <div className="mb-6 bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between flex-wrap gap-4">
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
                  All ({bookedRooms.length})
                </button>
                <button
                  onClick={() => setFilterType('regular')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    filterType === 'regular'
                      ? 'bg-green-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  My Bookings ({regularBookings.length})
                </button>
                <button
                  onClick={() => setFilterType('fulfilled')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    filterType === 'fulfilled'
                      ? 'bg-purple-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Fulfilled Requests ({fulfilledRequests.length})
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Rooms Display */}
        {displayedRooms.length === 0 ? (
          <div className="text-center py-16">
            <div className="relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full animate-pulse"></div>
              </div>
              <div className="relative z-10 w-20 h-20 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <BuildingOfficeIcon className="w-10 h-10 text-white" />
              </div>
            </div>
            <h4 className="text-xl font-semibold text-gray-700 mb-2">No booked rooms found</h4>
            <p className="text-gray-500">You haven't booked any rooms yet!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedRooms.map((room) => (
              <div 
                key={room.id} 
                className={`group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border overflow-hidden ${
                  room.fulfilledRequest 
                    ? 'border-purple-200 hover:border-purple-300' 
                    : 'border-blue-200 hover:border-blue-300'
                }`}
              >
                {/* Room Header */}
                <div className="p-6 pb-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-3 ${
                        room.fulfilledRequest 
                          ? 'bg-gradient-to-r from-purple-500 to-pink-600' 
                          : 'bg-gradient-to-r from-blue-500 to-indigo-600'
                      }`}>
                        <BuildingOfficeIcon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{room.room}</h3>
                        <p className="text-sm text-gray-500">
                          {room.fulfilledRequest ? `Allocated by ${room.postedBy}` : `Posted by ${room.postedBy}`}
                        </p>
                      </div>
                    </div>
                    {room.fulfilledRequest && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        <CheckCircleIcon className="w-3 h-3 mr-1" />
                        Request Fulfilled
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  {room.description && (
                    <p className="text-gray-700 mb-4 line-clamp-2">{room.description}</p>
                  )}

                  {/* Room Details */}
                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <CalendarIcon className="w-4 h-4 mr-2 text-blue-500" />
                      <span>{formatRoomDate(room.date)}</span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600">
                      <ClockIcon className="w-4 h-4 mr-2 text-green-500" />
                      <span>{formatRoomTime(room.startTime, room.endTime)}</span>
                    </div>
                    
                    {room.location && (
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPinIcon className="w-4 h-4 mr-2 text-purple-500" />
                        <span>{room.location}</span>
                      </div>
                    )}
                    
                    {room.capacity && (
                      <div className="flex items-center text-sm text-gray-600">
                        <UsersIcon className="w-4 h-4 mr-2 text-orange-500" />
                        <span>{room.capacity} people</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Resources */}
                {room.resources && (
                  <div className="px-6 pb-4">
                    <div className="flex flex-wrap gap-2">
                      {room.resources.split(', ').slice(0, 3).map((resource, index) => (
                        <span 
                          key={index} 
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            room.fulfilledRequest 
                              ? 'bg-purple-100 text-purple-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}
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

                {/* Action Button */}
                <div className="px-6 pb-6">
                  <button
                    onClick={() => handleDelete(room.id!, room.fulfilledRequest || false)}
                    className={`w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 ${
                      room.fulfilledRequest
                        ? 'bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white'
                        : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white'
                    }`}
                  >
                    {room.fulfilledRequest ? 'Decline Allocation' : 'Remove Booking'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookedRooms;

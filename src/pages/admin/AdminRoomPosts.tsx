import React, { useState, useEffect } from 'react';
import { 
  CalendarIcon, 
  ClockIcon, 
  MapPinIcon, 
  UsersIcon,
  TrashIcon,
  EyeIcon,
  PlusIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { getAllRoomPosts, deleteRoomPost } from '../../services/roomService';
import { RoomPost } from '../../types';

const AdminRoomPosts: React.FC = () => {
  const [roomPosts, setRoomPosts] = useState<RoomPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'past'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRoomPosts();
  }, []);

  const fetchRoomPosts = async () => {
    try {
      setLoading(true);
      const posts = await getAllRoomPosts();
      setRoomPosts(posts);
    } catch (err) {
      console.error('Failed to fetch room posts:', err);
      setError('Failed to load room posts');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this room post?')) {
      return;
    }

    try {
      await deleteRoomPost(id);
      setRoomPosts(roomPosts.filter(post => post.id !== id));
      setSuccess('Room post deleted successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Failed to delete room post:', err);
      setError('Failed to delete room post');
      setTimeout(() => setError(null), 3000);
    }
  };

  const isRoomActive = (post: RoomPost): boolean => {
    const now = new Date();
    const roomDate = new Date(post.date);
    const startTime = new Date(`${post.date}T${post.startTime}`);
    const endTime = new Date(`${post.date}T${post.endTime}`);
    
    // Room is active if:
    // 1. The room date is in the future, OR
    // 2. The room date is today AND the current time is before the room's end time
    const isFutureDate = roomDate > new Date(now.toDateString());
    const isTodayAndNotEnded = roomDate.toDateString() === now.toDateString() && now < endTime;
    
    return isFutureDate || isTodayAndNotEnded;
  };

  const filteredPosts = roomPosts.filter(post => {
    const matchesFilter = filter === 'all' || 
                         (filter === 'active' && isRoomActive(post)) ||
                         (filter === 'past' && !isRoomActive(post));
    
    const matchesSearch = (post.room || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (post.postedBy || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (post.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">Manage Room Posts</h1>
          <p className="text-lg text-gray-600">View, manage, and delete room posts from all users</p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6" role="alert">
            <strong className="font-bold">Error!</strong>
            <span className="block sm:inline"> {error}</span>
          </div>
        )}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-6" role="alert">
            <strong className="font-bold">Success!</strong>
            <span className="block sm:inline"> {success}</span>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="flex items-center gap-2">
                <FunnelIcon className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filter:</span>
              </div>
              <div className="flex gap-2">
                {(['all', 'active', 'past'] as const).map((filterType) => (
                  <button
                    key={filterType}
                    onClick={() => setFilter(filterType)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      filter === filterType
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <input
                type="text"
                placeholder="Search rooms, users, or descriptions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64 px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Room Posts Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading room posts...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <CalendarIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No room posts found</h3>
            <p className="text-gray-600">No room posts match your current filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className={`bg-white rounded-2xl shadow-lg border transition-all duration-300 hover:shadow-xl ${
                  isRoomActive(post) 
                    ? 'border-green-200 hover:border-green-300' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {/* Status Badge */}
                <div className="p-4 pb-0">
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                    isRoomActive(post)
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {isRoomActive(post) ? '🟢 Active' : '⏰ Past'}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-bold text-gray-900">{post.roomNumber}</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDelete(post.id!)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete room post"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{post.description}</p>

                  {/* Details */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CalendarIcon className="w-4 h-4" />
                      <span>{formatDate(post.date)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <ClockIcon className="w-4 h-4" />
                      <span>{formatTime(post.startTime)} - {formatTime(post.endTime)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPinIcon className="w-4 h-4" />
                      <span>{post.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <UsersIcon className="w-4 h-4" />
                      <span>Capacity: {post.capacity}</span>
                    </div>
                  </div>

                  {/* Posted By */}
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <p className="text-sm text-gray-500">
                      Posted by: <span className="font-medium text-gray-700">{post.postedBy}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary */}
        <div className="mt-8 bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{roomPosts.length}</div>
              <div className="text-sm text-blue-800">Total Posts</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {roomPosts.filter(isRoomActive).length}
              </div>
              <div className="text-sm text-green-800">Active Posts</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-600">
                {roomPosts.filter(post => !isRoomActive(post)).length}
              </div>
              <div className="text-sm text-gray-800">Past Posts</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRoomPosts;

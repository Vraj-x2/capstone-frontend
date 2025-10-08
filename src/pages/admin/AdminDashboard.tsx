import React, { useState, useEffect } from 'react';
import { 
  UsersIcon, 
  BuildingOfficeIcon, 
  ClipboardDocumentListIcon,
  BellIcon,
  ChartBarIcon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { 
  fetchRoomPosts, 
  fetchRoomRequests, 
  getActiveRoomPosts, 
  getPastRoomPosts,
  getActiveRoomRequests,
  getPastRoomRequests
} from '../../services/roomService';
import { getUserNotifications, getUnreadNotificationCount } from '../../services/notificationService';
import { getDashboardEntriesByUsername } from '../../services/dashboardService';
import { getAllUsers } from '../../services/userService';
import { RoomPost, RoomRequest, DashboardEntry } from '../../types';

interface DashboardStats {
  totalUsers: number;
  totalRoomPosts: number;
  totalRoomRequests: number;
  activeRoomPosts: number;
  pastRoomPosts: number;
  activeRoomRequests: number;
  pastRoomRequests: number;
  unreadNotifications: number;
  totalScheduleEntries: number;
}

interface ScheduleData {
  id: number;
  room: string;
  subject: string;
  instructor: string;
  date: string;
  startTime: string;
  endTime: string;
  day: string;
  status: 'active' | 'completed' | 'cancelled';
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalRoomPosts: 0,
    totalRoomRequests: 0,
    activeRoomPosts: 0,
    pastRoomPosts: 0,
    activeRoomRequests: 0,
    pastRoomRequests: 0,
    unreadNotifications: 0,
    totalScheduleEntries: 0
  });
  
  const [loading, setLoading] = useState(true);
  const [recentPosts, setRecentPosts] = useState<RoomPost[]>([]);
  const [recentRequests, setRecentRequests] = useState<RoomRequest[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [scheduleData, setScheduleData] = useState<ScheduleData[]>([]);
  
  const adminName = localStorage.getItem("username") || "Admin";

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load all data in parallel
      const [
        roomPosts, 
        roomRequests, 
        activePosts, 
        pastPosts, 
        activeRequests, 
        pastRequests,
        users,
        unreadCount,
        userNotifications
      ] = await Promise.all([
        fetchRoomPosts(),
        fetchRoomRequests(),
        getActiveRoomPosts(),
        getPastRoomPosts(),
        getActiveRoomRequests(),
        getPastRoomRequests(),
        getAllUsers(),
        getUnreadNotificationCount(1), // Admin user ID
        getUserNotifications(1)
      ]);

      // Load schedule data from all users (not just admin)
      const allScheduleEntries = await Promise.all(
        users.map(user => getDashboardEntriesByUsername(user.username))
      );
      const flatScheduleEntries = allScheduleEntries.flat();
      
      const formattedSchedule = flatScheduleEntries.map((entry, index) => ({
        id: entry.id || index + 1,
        room: entry.room,
        subject: entry.subject,
        instructor: entry.users?.username || 'Unknown',
        date: entry.date,
        startTime: entry.startTime,
        endTime: entry.endTime,
        day: entry.day,
        status: 'active' as const
      }));

      // Update stats with real data
      setStats({
        totalUsers: users.length,
        totalRoomPosts: roomPosts.length,
        totalRoomRequests: roomRequests.length,
        activeRoomPosts: activePosts.length,
        pastRoomPosts: pastPosts.length,
        activeRoomRequests: activeRequests.length,
        pastRoomRequests: pastRequests.length,
        unreadNotifications: unreadCount.count,
        totalScheduleEntries: flatScheduleEntries.length
      });

      // Set recent data (last 5 items)
      setRecentPosts(roomPosts.slice(0, 5));
      setRecentRequests(roomRequests.slice(0, 5));
      setNotifications(userNotifications.slice(0, 5));
      setScheduleData(formattedSchedule.slice(0, 10)); // Show more schedule entries

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircleIcon className="w-4 h-4" />;
      case 'completed':
        return <ClockIcon className="w-4 h-4" />;
      case 'cancelled':
        return <ExclamationTriangleIcon className="w-4 h-4" />;
      default:
        return <InformationCircleIcon className="w-4 h-4" />;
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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back, {adminName}! Overview of faculty room management system</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <UsersIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <BuildingOfficeIcon className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Room Posts</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalRoomPosts}</p>
                <p className="text-xs text-gray-500">{stats.activeRoomPosts} active, {stats.pastRoomPosts} past</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <ClipboardDocumentListIcon className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Room Requests</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalRoomRequests}</p>
                <p className="text-xs text-gray-500">{stats.activeRoomRequests} active, {stats.pastRoomRequests} past</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <BellIcon className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Notifications</p>
                <p className="text-2xl font-bold text-gray-900">{stats.unreadNotifications}</p>
                <p className="text-xs text-gray-500">unread</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Schedule Data */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Scheduled Classes</h2>
                  <div className="flex items-center text-sm text-gray-500">
                    <CalendarIcon className="w-4 h-4 mr-1" />
                    {scheduleData.length} classes
                  </div>
                </div>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {scheduleData.length > 0 ? (
                    scheduleData.map((schedule) => (
                      <div key={schedule.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <BuildingOfficeIcon className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{schedule.room} - {schedule.subject}</h3>
                            <p className="text-sm text-gray-600">{schedule.instructor}</p>
                            <p className="text-xs text-gray-500">{schedule.day}, {schedule.date} | {schedule.startTime} - {schedule.endTime}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(schedule.status)}`}>
                            {getStatusIcon(schedule.status)}
                            <span className="ml-1 capitalize">{schedule.status}</span>
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No scheduled classes found</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="space-y-6">
            {/* Recent Room Posts */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Recent Room Posts</h2>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  {recentPosts.length > 0 ? (
                    recentPosts.map((post) => (
                      <div key={post.id} className="flex items-start space-x-3">
                        <div className="p-1 bg-green-100 rounded">
                          <BuildingOfficeIcon className="w-4 h-4 text-green-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{post.room}</p>
                          <p className="text-xs text-gray-500">by {post.postedBy}</p>
                          <p className="text-xs text-gray-500">{post.date} | {post.startTime} - {post.endTime}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No recent room posts</p>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Room Requests */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Recent Room Requests</h2>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  {recentRequests.length > 0 ? (
                    recentRequests.map((request) => (
                      <div key={request.id} className="flex items-start space-x-3">
                        <div className="p-1 bg-purple-100 rounded">
                          <ClipboardDocumentListIcon className="w-4 h-4 text-purple-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{request.description}</p>
                          <p className="text-xs text-gray-500">by {request.postedBy}</p>
                          <p className="text-xs text-gray-500">{request.date} | {request.startTime} - {request.endTime}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No recent room requests</p>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Notifications */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Recent Notifications</h2>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  {notifications.length > 0 ? (
                    notifications.map((notification) => (
                      <div key={notification.id} className="flex items-start space-x-3">
                        <div className="p-1 bg-yellow-100 rounded">
                          <BellIcon className="w-4 h-4 text-yellow-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                          <p className="text-xs text-gray-500">{notification.message}</p>
                          <p className="text-xs text-gray-500">{new Date(notification.timestamp).toLocaleString()}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No recent notifications</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
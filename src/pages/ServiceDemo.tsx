// src/pages/ServiceDemo.tsx
import React, { useEffect, useState } from "react";
import { 
  // User Services
  getAllUsers, getUserById, createUser, updateUser, deleteUser, getCurrentUser,
  // Auth Services
  loginUser, logoutUser, registerUser, checkAuth,
  // Locker Services
  getAvailableLockers, bookLocker, getUserBookings, cancelBooking, extendBooking,
  // Admin Locker Services
  createLocker, createLockerLocation, toggleLockerStatus, getLockerStats,
  // Message Services
  sendMessage, getMessagesBetween,
  // Room Services
  createRoomPost, fetchRoomPosts, createRoomRequest, fetchRoomRequests,
  // Dashboard Services
  addDashboardEntry, getDashboardEntriesByUsername,
  // Payment Services
  startCheckout, mockPaymentSucceed
} from "../services";
import { User, Locker, Booking, Message, RoomPost, RoomRequest, DashboardEntry } from "../types";

const ServiceDemo: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [lockers, setLockers] = useState<Locker[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [roomPosts, setRoomPosts] = useState<RoomPost[]>([]);
  const [roomRequests, setRoomRequests] = useState<RoomRequest[]>([]);
  const [dashboardEntries, setDashboardEntries] = useState<DashboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Demo functions for each service
  const demoUserServices = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Get all users
      const allUsers = await getAllUsers();
      setUsers(allUsers);
      console.log("All users:", allUsers);
      
      // Get current user
      try {
        const current = await getCurrentUser();
        setCurrentUser(current);
        console.log("Current user:", current);
      } catch (err) {
        console.log("No current user (not logged in)");
      }
      
    } catch (err: any) {
      setError(`User services error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const demoLockerServices = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Get available lockers
      const availableLockers = await getAvailableLockers();
      setLockers(availableLockers);
      console.log("Available lockers:", availableLockers);
      
      // Get locker stats (admin function)
      try {
        const stats = await getLockerStats();
        console.log("Locker stats:", stats);
      } catch (err) {
        console.log("Locker stats not available (not admin)");
      }
      
    } catch (err: any) {
      setError(`Locker services error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const demoRoomServices = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Get room posts
      const posts = await fetchRoomPosts();
      setRoomPosts(posts);
      console.log("Room posts:", posts);
      
      // Get room requests
      const requests = await fetchRoomRequests();
      setRoomRequests(requests);
      console.log("Room requests:", requests);
      
    } catch (err: any) {
      setError(`Room services error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const demoMessageServices = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Get messages between users (if we have users)
      if (users.length >= 2) {
        const messages = await getMessagesBetween(users[0].id, users[1].id);
        setMessages(messages);
        console.log("Messages between users:", messages);
      }
      
    } catch (err: any) {
      setError(`Message services error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const demoDashboardServices = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Get dashboard entries for current user
      if (currentUser) {
        const entries = await getDashboardEntriesByUsername(currentUser.username);
        setDashboardEntries(entries);
        console.log("Dashboard entries:", entries);
      }
      
    } catch (err: any) {
      setError(`Dashboard services error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const demoAuthServices = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Check auth status
      const authStatus = await checkAuth();
      console.log("Auth status:", authStatus);
      
    } catch (err: any) {
      setError(`Auth services error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Load initial data
  useEffect(() => {
    demoUserServices();
    demoLockerServices();
    demoRoomServices();
    demoAuthServices();
  }, []);

  return (
    <div className="px-6 py-6 min-h-screen bg-gradient-to-b from-blue-50/60 to-white">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        API Services Demo
      </h1>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Services Demo */}
        <div className="bg-white p-6 rounded-xl shadow border">
          <h2 className="text-xl font-semibold mb-4">User Services</h2>
          <div className="space-y-2">
            <button
              onClick={demoUserServices}
              disabled={loading}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? "Loading..." : "Load Users"}
            </button>
            <p className="text-sm text-gray-600">
              Users loaded: {users.length}
            </p>
            {currentUser && (
              <p className="text-sm text-green-600">
                Current user: {currentUser.username} ({currentUser.role})
              </p>
            )}
          </div>
        </div>

        {/* Locker Services Demo */}
        <div className="bg-white p-6 rounded-xl shadow border">
          <h2 className="text-xl font-semibold mb-4">Locker Services</h2>
          <div className="space-y-2">
            <button
              onClick={demoLockerServices}
              disabled={loading}
              className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400"
            >
              {loading ? "Loading..." : "Load Lockers"}
            </button>
            <p className="text-sm text-gray-600">
              Available lockers: {lockers.length}
            </p>
          </div>
        </div>

        {/* Room Services Demo */}
        <div className="bg-white p-6 rounded-xl shadow border">
          <h2 className="text-xl font-semibold mb-4">Room Services</h2>
          <div className="space-y-2">
            <button
              onClick={demoRoomServices}
              disabled={loading}
              className="w-full px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:bg-gray-400"
            >
              {loading ? "Loading..." : "Load Rooms"}
            </button>
            <p className="text-sm text-gray-600">
              Room posts: {roomPosts.length}
            </p>
            <p className="text-sm text-gray-600">
              Room requests: {roomRequests.length}
            </p>
          </div>
        </div>

        {/* Message Services Demo */}
        <div className="bg-white p-6 rounded-xl shadow border">
          <h2 className="text-xl font-semibold mb-4">Message Services</h2>
          <div className="space-y-2">
            <button
              onClick={demoMessageServices}
              disabled={loading || users.length < 2}
              className="w-full px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 disabled:bg-gray-400"
            >
              {loading ? "Loading..." : "Load Messages"}
            </button>
            <p className="text-sm text-gray-600">
              Messages loaded: {messages.length}
            </p>
          </div>
        </div>

        {/* Dashboard Services Demo */}
        <div className="bg-white p-6 rounded-xl shadow border">
          <h2 className="text-xl font-semibold mb-4">Dashboard Services</h2>
          <div className="space-y-2">
            <button
              onClick={demoDashboardServices}
              disabled={loading || !currentUser}
              className="w-full px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:bg-gray-400"
            >
              {loading ? "Loading..." : "Load Dashboard"}
            </button>
            <p className="text-sm text-gray-600">
              Dashboard entries: {dashboardEntries.length}
            </p>
          </div>
        </div>

        {/* Auth Services Demo */}
        <div className="bg-white p-6 rounded-xl shadow border">
          <h2 className="text-xl font-semibold mb-4">Auth Services</h2>
          <div className="space-y-2">
            <button
              onClick={demoAuthServices}
              disabled={loading}
              className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-gray-400"
            >
              {loading ? "Loading..." : "Check Auth"}
            </button>
            <p className="text-sm text-gray-600">
              Check authentication status
            </p>
          </div>
        </div>
      </div>

      {/* Data Display */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Users List */}
        {users.length > 0 && (
          <div className="bg-white p-6 rounded-xl shadow border">
            <h3 className="text-lg font-semibold mb-4">Users ({users.length})</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {users.slice(0, 5).map((user) => (
                <div key={user.id} className="p-2 bg-gray-50 rounded">
                  <p className="font-medium">{user.username}</p>
                  <p className="text-sm text-gray-600">{user.email} - {user.role}</p>
                </div>
              ))}
              {users.length > 5 && (
                <p className="text-sm text-gray-500">... and {users.length - 5} more</p>
              )}
            </div>
          </div>
        )}

        {/* Lockers List */}
        {lockers.length > 0 && (
          <div className="bg-white p-6 rounded-xl shadow border">
            <h3 className="text-lg font-semibold mb-4">Lockers ({lockers.length})</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {lockers.slice(0, 5).map((locker) => (
                <div key={locker.id} className="p-2 bg-gray-50 rounded">
                  <p className="font-medium">Locker {locker.lockerNumber}</p>
                  <p className="text-sm text-gray-600">
                    {locker.location.building} - {locker.location.floor}
                  </p>
                  <p className="text-sm text-gray-500">
                    ${locker.basePrice} - {locker.active ? 'Active' : 'Inactive'}
                  </p>
                </div>
              ))}
              {lockers.length > 5 && (
                <p className="text-sm text-gray-500">... and {lockers.length - 5} more</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Service Information */}
      <div className="mt-8 bg-white p-6 rounded-xl shadow border">
        <h3 className="text-lg font-semibold mb-4">Available Services</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div>
            <h4 className="font-medium text-blue-600">User Services</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>getAllUsers()</li>
              <li>getUserById()</li>
              <li>createUser()</li>
              <li>updateUser()</li>
              <li>deleteUser()</li>
              <li>getCurrentUser()</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-green-600">Locker Services</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>getAvailableLockers()</li>
              <li>bookLocker()</li>
              <li>getUserBookings()</li>
              <li>cancelBooking()</li>
              <li>extendBooking()</li>
              <li>createLocker()</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-purple-600">Room Services</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>createRoomPost()</li>
              <li>fetchRoomPosts()</li>
              <li>createRoomRequest()</li>
              <li>fetchRoomRequests()</li>
              <li>bookRoom()</li>
              <li>fetchBookedRooms()</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-orange-600">Message Services</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>sendMessage()</li>
              <li>getMessagesBetween()</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-indigo-600">Dashboard Services</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>addDashboardEntry()</li>
              <li>getDashboardEntriesByUsername()</li>
              <li>deleteDashboardEntry()</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-red-600">Payment Services</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>startCheckout()</li>
              <li>mockPaymentSucceed()</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDemo;

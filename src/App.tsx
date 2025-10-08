import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import { NotificationProvider } from "./contexts/NotificationContext";
import Dashboard from "./pages/Dashboard";
import ScheduleViewer from "./pages/ScheduleViewer";
import ChatSystem from "./pages/ChatSystem";
import CrowdData from "./pages/CrowdData";
import ResourceManagement from "./pages/ResourceManagement";
import FeedbackSubmission from "./pages/FeedbackSubmission";
import FacultyProfile from "./pages/FacultyProfile";
import PostRoom from "./pages/PostRoom";
import RoomDetailPage from "./pages/RoomDetailPage";
import PostRoomRequest from "./pages/PostRoomRequest";
import MyBookedRooms from "./pages/MyBookedRooms";
import MyRooms from "./pages/MyRooms";
import EditDashboard from "./pages/EditDahsboard";
import BrowseAvailableRooms from "./pages/BrowseAvailableRooms";
import ScheduleManager from "./pages/ScheduleManager";

// Admin imports
import AdminSidebar from "./components/AdminSidebar";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLockers from "./pages/admin/AdminLockers";
import AdminRooms from "./pages/admin/AdminRooms";
import AdminRoomPosts from "./pages/admin/AdminRoomPosts";
import AdminRoomRequests from "./pages/admin/AdminRoomRequests";
import AdminReports from "./pages/admin/AdminReports";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminChat from "./pages/admin/AdminChat";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminCancellationRequests from "./pages/admin/AdminCancellationRequests";

import { authService } from "./services/authService";
import FacultyLockers from "./pages/FacultyLockers";
import MyLockers from "./pages/MyLockers";
import ServiceDemo from "./pages/ServiceDemo";
import LandingPage from "./pages/LandingPage";

function App() {

  const [isAuthenticated, setIsAuthenticated] = useState(authService.isLoggedIn());
  const [role, setRole] = useState<string | null>(authService.getRole());
  
  
  

  // Function to update both auth and role state
  const updateAuthState = () => {
    const isAuth = authService.isLoggedIn();
    const userRole = authService.getRole();
    setIsAuthenticated(isAuth);
    setRole(userRole);
  };
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // keep role in sync with localStorage
  useEffect(() => {
    updateAuthState();
  }, []);


  
  return (
    <Router>
      <Routes>
        {/* Landing Page - Show first */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to={role === "ADMIN" ? "/admin/dashboard" : "/dashboard"} />
            ) : (
              <LandingPage setIsAuthenticated={setIsAuthenticated} updateAuthState={updateAuthState} />
            )
          }
        />

        {/* Login & Register - Redirect to landing page since we use popup modals */}
        <Route
          path="/login"
          element={<Navigate to="/" replace />}
        />
        <Route
          path="/register"
          element={<Navigate to="/" replace />}
        />

        {/* Admin routes */}
        <Route
          path="/admin/*"
          element={
            isAuthenticated && role === "ADMIN" ? (
              <NotificationProvider userId={parseInt(localStorage.getItem('userId') || '0')}>
                <div className="flex h-screen bg-gray-100">
                  <AdminSidebar />
                  <div className="flex flex-col flex-1 overflow-hidden">
                         <Header
                           setIsAuthenticated={setIsAuthenticated}
                           updateAuthState={updateAuthState}
                           onToggleSidebar={toggleSidebar}
                         />
                    <main className="flex-1 overflow-y-auto p-4">
                      <Routes>
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="lockers" element={<AdminLockers />} />
                        <Route path="rooms" element={<AdminRooms />} />
                        <Route path="room-posts" element={<AdminRoomPosts />} />
                        <Route path="room-requests" element={<AdminRoomRequests />} />
                        <Route path="browse-rooms" element={<BrowseAvailableRooms />} />
                        <Route path="post-room" element={<PostRoom />} />
                        <Route path="users" element={<AdminUsers />} />
                        <Route path="reports" element={<AdminReports />} />
                        <Route path="cancellation-requests" element={<AdminCancellationRequests />} />
                        <Route path="chat" element={<AdminChat />} />
                        <Route path="profile" element={<AdminProfile />} />
                      </Routes>
                    </main>
                  </div>
                </div>
              </NotificationProvider>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Faculty/normal user routes */}
        <Route
          path="/dashboard/*"
          element={
            isAuthenticated && role !== "ADMIN" ? (
              <NotificationProvider userId={parseInt(localStorage.getItem('userId') || '0')}>
                <div className="flex h-screen bg-gray-100">
                  <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
                  <div className="flex flex-col flex-1 overflow-hidden">
                         <Header
                           setIsAuthenticated={setIsAuthenticated}
                           updateAuthState={updateAuthState}
                           onToggleSidebar={toggleSidebar}
                         />
                    <main className="flex-1 overflow-y-auto p-4">
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/booking" element={<BrowseAvailableRooms />} />
                      <Route path="/schedule" element={<ScheduleViewer />} />
                      <Route path="/new-room-request" element={<PostRoomRequest />} />
                      <Route path="/chat" element={<ChatSystem />} />
                      <Route path="/crowd" element={<CrowdData />} />
                      <Route path="/resources" element={<ResourceManagement />} />
                      <Route path="/feedback" element={<FeedbackSubmission />} />
                      <Route path="/profile" element={<FacultyProfile />} />
                      <Route path="/post-room" element={<PostRoom />} />
                      <Route path="/room/:id" element={<RoomDetailPage />} />
                      <Route path="/my-booked-rooms" element={<MyBookedRooms />} />
                      <Route path="/my-rooms" element={<MyRooms />} />
                      <Route path="/edit-dashboard" element={<EditDashboard />} />
                      <Route path="/schedule-manager" element={<ScheduleManager />} />
                      <Route path="/lockers" element={<FacultyLockers />} />
                      <Route path="/my-lockers" element={<MyLockers />} />
                      <Route path="/demo" element={<ServiceDemo />} />
                      <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                    </main>
                  </div>
                </div>
              </NotificationProvider>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        
        {/* Fallback route for any unmatched paths */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

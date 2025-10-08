import React, { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import {
  HomeIcon,
  CalendarIcon,
  UsersIcon,
  PackageIcon,
  BarChartIcon,
  HammerIcon,
  MessageCircleIcon,
  PlusIcon,
  EyeIcon,
  TrashIcon,
  UserIcon,
  ClockIcon,
} from "lucide-react";
import { getUnreadMessageCount } from '../services/messageService';
import { getAllUsers } from '../services/userService';

const AdminSidebar: React.FC = () => {
  const location = useLocation();
  const activeTab = location.pathname.split("/")[2]; // after /admin/
  const [totalUnreadMessages, setTotalUnreadMessages] = useState(0);
  const currentUserId = parseInt(localStorage.getItem('userId') || '0');

  useEffect(() => {
    loadTotalUnreadMessages();
    
    // Refresh unread count every 10 seconds
    const interval = setInterval(loadTotalUnreadMessages, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadTotalUnreadMessages = async () => {
    try {
      const users = await getAllUsers();
      const otherUsers = users.filter(user => user.id !== currentUserId);
      
      let total = 0;
      for (const user of otherUsers) {
        const unreadCount = await getUnreadMessageCount(user.id);
        total += unreadCount;
      }
      
      setTotalUnreadMessages(total);
    } catch (error) {
      console.error('Error loading unread message count:', error);
    }
  };

  const menuItems = [
    {
      id: "dashboard",
      name: "Dashboard",
      icon: <HomeIcon size={20} />,
      path: "/admin/dashboard",
    },
    {
      id: "lockers",
      name: "Manage Lockers",
      icon: <PackageIcon size={20} />,
      path: "/admin/lockers",
    },
    {
      id: "room-posts",
      name: "Manage Room Posts",
      icon: <CalendarIcon size={20} />,
      path: "/admin/room-posts",
    },
    {
      id: "room-requests",
      name: "Manage Room Requests",
      icon: <TrashIcon size={20} />,
      path: "/admin/room-requests",
    },
    {
      id: "browse-rooms",
      name: "Browse All Rooms",
      icon: <EyeIcon size={20} />,
      path: "/admin/browse-rooms",
    },
    {
      id: "post-room",
      name: "Post Room",
      icon: <PlusIcon size={20} />,
      path: "/admin/post-room",
    },
    {
      id: "users",
      name: "User Management",
      icon: <UsersIcon size={20} />,
      path: "/admin/users",
    },
    {
      id: "reports",
      name: "Reports",
      icon: <BarChartIcon size={20} />,
      path: "/admin/reports",
    },
    {
      id: "cancellation-requests",
      name: "Cancellation Requests",
      icon: <ClockIcon size={20} />,
      path: "/admin/cancellation-requests",
    },
    {
      id: "chat",
      name: "Admin Chat",
      icon: <MessageCircleIcon size={20} />,
      path: "/admin/chat",
    },
    {
      id: "profile",
      name: "Profile",
      icon: <UserIcon size={20} />,
      path: "/admin/profile",
    },
  ];

  return (
    <aside className="bg-blue-800 text-white w-64 flex-shrink-0 hidden md:block">
      <div className="p-4">
        <h1 className="text-2xl font-bold">InstiManage Admin</h1>
      </div>
      <nav className="mt-8">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id} className="mb-2">
              <Link
                to={item.path}
                className={`flex items-center justify-between w-full px-4 py-3 text-left transition-colors 
                  ${
                    item.isUnderDevelopment
                      ? "text-red-500 cursor-not-allowed"
                      : "hover:bg-blue-700"
                  }
                  ${activeTab === item.id ? "bg-blue-700" : ""}`}
              >
                <div className="flex items-center">
                  <span className="mr-3">{item.icon}</span>
                  {item.name}
                </div>
                {item.id === 'chat' && totalUnreadMessages > 0 && (
                  <span className="bg-red-500 text-white text-xs rounded-full h-5 min-w-[20px] px-1.5 flex items-center justify-center font-semibold">
                    {totalUnreadMessages}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default AdminSidebar;

import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  CalendarIcon,
  PackageIcon,
  HomeIcon,
  DoorOpenIcon,
  EditIcon,
  LockIcon,
  ClipboardListIcon,
  MessageCircleIcon,
  UserIcon,
  BuildingIcon,
} from 'lucide-react';
import { getUnreadMessageCount } from '../services/messageService';
import { getAllUsers } from '../services/userService';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const location = useLocation();
  const pathSegments = location.pathname.split('/');
  const activeTab = pathSegments.length > 2 ? pathSegments[2] : pathSegments[1]; // Get the correct segment for dashboard routes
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
      id: 'dashboard',
      name: 'Dashboard',
      icon: <HomeIcon size={20} />, 
      path: '/dashboard',
    },
    {
      id: 'booking',
      name: 'Browse Available Rooms',
      icon: <CalendarIcon size={20} />, 
      path: '/dashboard/booking',
    },
    {
      id: 'lockers',
      name: 'Browse Lockers',
      icon: <LockIcon size={20} />, 
      path: '/dashboard/lockers',
    },
    {
      id: 'my-lockers',
      name: 'My Locker Bookings',
      icon: <ClipboardListIcon size={20} />, 
      path: '/dashboard/my-lockers',
    },
    {
      id: 'post-room',
      name: 'Post Room',
      icon: <DoorOpenIcon size={20} />, 
      path: '/dashboard/post-room',
    },
    {
      id: 'new-room-request',
      name: 'Request a Room',
      icon: <PackageIcon size={20} />, 
      path: '/dashboard/new-room-request',
    },
    {
      id: 'my-booked-rooms',
      name: 'My Booked Rooms',
      icon: <CalendarIcon size={20} />, 
      path: '/dashboard/my-booked-rooms',
    },
    {
      id: 'my-rooms',
      name: 'My Rooms',
      icon: <BuildingIcon size={20} />, 
      path: '/dashboard/my-rooms',
    },
    {
      id: 'edit-dashboard',
      name: 'Edit Dashboard',
      icon: <EditIcon size={20} />, 
      path: '/dashboard/edit-dashboard',
    },
    {
      id: 'schedule-manager',
      name: 'Schedule Manager',
      icon: <CalendarIcon size={20} />, 
      path: '/dashboard/schedule-manager',
    },
    {
      id: 'chat',
      name: 'Chat',
      icon: <MessageCircleIcon size={20} />, 
      path: '/dashboard/chat',
    },
    {
      id: 'profile',
      name: 'Faculty Profile',
      icon: <UserIcon size={20} />, 
      path: '/dashboard/profile',
    },
  //   {
  //     id: 'demo',
  //     name: 'API Demo',
  //     icon: <CodeIcon size={20} />, 
  //     path: '/dashboard/demo',
  //   },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" 
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`
        bg-blue-800 text-white w-64 flex-shrink-0 
        fixed md:relative z-50 md:z-auto
        h-full md:h-auto
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
      <div className="p-4">
        <h1 className="text-2xl font-bold">InstiManage</h1>
      </div>
      <nav className="mt-8">
        <ul>
          {menuItems.map(item => (
            <li key={item.id} className="mb-2">
              <Link
                to={item.path}
                className={`flex items-center justify-between w-full px-4 py-3 text-left transition-colors 
                  hover:bg-blue-700
                  ${activeTab === item.id ? 'bg-blue-700' : ''}`}
                onClick={() => {
                  if (onClose) {
                    onClose();
                  }
                }}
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
    </>
  );
};

export default Sidebar;

import React, { useState, useEffect, useRef } from 'react';
import { UserIcon, MenuIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../services/api';
import NotificationBell from './NotificationBell';

interface HeaderProps {
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean>>;
  updateAuthState?: () => void;
  onToggleSidebar?: () => void;
}

const Header: React.FC<HeaderProps> = ({
  setIsAuthenticated,
  updateAuthState,
  onToggleSidebar
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();
  const userMenuRef = useRef<HTMLDivElement>(null);
  
  const currentUserId = parseInt(localStorage.getItem('userId') || '0');

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu]);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      // Always clear local state regardless of server response
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('userId');
      localStorage.removeItem('username');
      localStorage.removeItem('userEmail');
      sessionStorage.clear();
      setIsAuthenticated(false);
      if (updateAuthState) {
        updateAuthState();
      }
      navigate('/');
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-4 py-3 flex justify-between items-center">
        <div className="flex items-center">
          <button
            onClick={onToggleSidebar}
            className="mr-4 p-2 rounded-md hover:bg-gray-100 md:hidden"
          >
            <MenuIcon size={24} className="text-gray-600" />
          </button>
          <h2 className="text-xl font-semibold text-gray-800">
            InsitiManage
          </h2>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Notification Bell */}
          {currentUserId > 0 && (
            <NotificationBell userId={currentUserId} />
          )}
          
          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-3 p-2 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 group"
            >
              <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white shadow-lg group-hover:shadow-xl transition-shadow">
                <UserIcon size={20} />
              </div>
              <div className="text-left">
                <span className="font-semibold text-gray-800 block">
                  {localStorage.getItem('username') || 'Guest'}
                </span>
                <span className="text-xs text-gray-500">
                  {localStorage.getItem('role') || 'User'}
                </span>
              </div>
            </button>
            
            {showUserMenu && (
              <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl z-50 border border-gray-100 overflow-hidden">
                {/* User Info Header */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 border-b border-gray-100">
                  <div className="flex items-center space-x-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white shadow-lg">
                      <UserIcon size={24} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {localStorage.getItem('username') || 'Guest'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {localStorage.getItem('userEmail') || 'user@example.com'}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Quick Stats - Only show for non-admin users */}
                {localStorage.getItem('role') !== 'ADMIN' && (
                  <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-600">4</div>
                        <div className="text-xs text-gray-500">Available Rooms</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">2</div>
                        <div className="text-xs text-gray-500">Your Posts</div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Menu Items */}
                <div className="py-2">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      const userRole = localStorage.getItem('role');
                      if (userRole === 'ADMIN') {
                        navigate('/admin/profile');
                      } else {
                        navigate('/dashboard/profile');
                      }
                    }}
                    className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center mr-3 group-hover:bg-blue-200 transition-colors">
                      <UserIcon size={16} className="text-blue-600" />
                    </div>
                    <div className="text-left">
                      <div className="font-medium">Profile</div>
                      <div className="text-xs text-gray-500">View and edit profile</div>
                    </div>
                  </button>
                  
                  {/* Only show Schedule and Settings for non-admin users */}
                  {localStorage.getItem('role') !== 'ADMIN' && (
                    <>
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          navigate('/dashboard/schedule-manager');
                        }}
                        className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-green-50 transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center mr-3 group-hover:bg-green-200 transition-colors">
                          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div className="text-left">
                          <div className="font-medium">Schedule</div>
                          <div className="text-xs text-gray-500">Manage your schedule</div>
                        </div>
                      </button>
                      
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          navigate('/dashboard/edit-dashboard');
                        }}
                        className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-purple-50 transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center mr-3 group-hover:bg-purple-200 transition-colors">
                          <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                        <div className="text-left">
                          <div className="font-medium">Settings</div>
                          <div className="text-xs text-gray-500">Customize dashboard</div>
                        </div>
                      </button>
                    </>
                  )}
                  
                  <div className="border-t border-gray-100 my-2"></div>
                  
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      handleLogout();
                    }}
                    className="flex items-center w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center mr-3 group-hover:bg-red-200 transition-colors">
                      <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <div className="font-medium">Logout</div>
                      <div className="text-xs text-red-500">Sign out of your account</div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
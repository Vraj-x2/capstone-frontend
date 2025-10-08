import {
  BookOpenIcon,
  CalendarIcon,
  ClockIcon,
  Trash2Icon,
  DoorOpenIcon,
  PackageIcon,
  PlusIcon,
  TrendingUpIcon,
  UsersIcon,
  StarIcon,
  ArrowRightIcon,
  FilterIcon,
  CalendarDaysIcon,
  SparklesIcon,
  ZapIcon,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../style/Dashboard.css';
import {
  getDashboardEntriesByUsername,
  deleteDashboardEntry,
} from '../services/dashboardService';
import { fetchRoomPosts, getBookedRoomsByUsername } from '../services/roomService';





// Dashboard card types
interface DashboardCard {
  id: string;
  type: 'schedule' | 'stats' | 'quick-action' | 'room-info' | 'custom';
  title: string;
  description: string;
  icon: string; // Changed from React.ReactNode to string for serialization
  color: string;
  position: { x: number; y: number };
  size: 'small' | 'medium' | 'large';
  visible: boolean;
  data?: any;
}

const Dashboard: React.FC = () => {
  const [roomPosts, setRoomPosts] = useState<any[]>([]);
  const [roomPostsByUserName, setRoomPostsByUserName] = useState<any[]>([]);
  const [dashboardEntries, setDashboardEntries] = useState<any[]>([]);

  const [loadingBooked, setLoadingBooked] = useState<boolean>(true);
  const [loadingPosts, setLoadingPosts] = useState<boolean>(true);
  const [loadingEntries, setLoadingEntries] = useState<boolean>(true);
  const [showWelcome, setShowWelcome] = useState<boolean>(false);
  // const [showDebug, setShowDebug] = useState<boolean>(false); // Commented out for production
 
  const [selectedDay, setSelectedDay] = useState<string>(
    new Date().toLocaleDateString('en-US', { weekday: 'long' })
  );
  const [selectedDate, setSelectedDate] = useState<string>('');

  // Week navigation state
  const [selectedWeek, setSelectedWeek] = useState<Date>(new Date());
  const [viewType, setViewType] = useState<'day' | 'week'>('day');

  // Week navigation functions
  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeek = new Date(selectedWeek);
    newWeek.setDate(selectedWeek.getDate() + (direction === 'next' ? 7 : -7));
    setSelectedWeek(newWeek);
  };

  const getWeekRange = () => {
    const startOfWeek = new Date(selectedWeek);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    return {
      start: startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      end: endOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
  };

  const getFilteredEntries = () => {
    if (viewType === 'week') {
      const startOfWeek = new Date(selectedWeek);
      const day = startOfWeek.getDay();
      const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
      startOfWeek.setDate(diff);
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      
      return dashboardEntries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= startOfWeek && entryDate <= endOfWeek;
      });
    }
    return dashboardEntries.filter(entry => entry.day === selectedDay);
  };

  // Helper function to format date from YYYY-MM-DD string
  const formatDateFromString = (dateString: string): string => {
    const [year, month, day] = dateString.split('-');
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Create date object only for getting day of week
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const dayName = dayNames[date.getDay()];
    const monthName = monthNames[parseInt(month) - 1];
    
    return `${dayName}, ${monthName} ${parseInt(day)}, ${year}`;
  };

  // Get filtered room posts based on selected date
  const getFilteredRoomPosts = () => {
    if (!selectedDate) return roomPosts;
    
    const filtered = roomPosts.filter(post => {
      // Parse dates properly to avoid timezone issues
      const [postYear, postMonth, postDay] = post.date.split('-');
      const [filterYear, filterMonth, filterDay] = selectedDate.split('-');
      
      // Create dates in local timezone
      const postDate = new Date(parseInt(postYear), parseInt(postMonth) - 1, parseInt(postDay));
      const filterDate = new Date(parseInt(filterYear), parseInt(filterMonth) - 1, parseInt(filterDay));
      
      // Compare dates without time
      return postDate.toDateString() === filterDate.toDateString();
    });
    
    return filtered;
  };

  // Dashboard customization state
  const [dashboardCards, setDashboardCards] = useState<DashboardCard[]>([
    {
      id: 'welcome-card',
      type: 'custom',
      title: 'Welcome Banner',
      description: 'Personalized welcome message',
      icon: 'star',
      color: 'from-blue-500 to-purple-600',
      position: { x: 0, y: 0 },
      size: 'large',
      visible: true
    },
    {
      id: 'action-cards',
      type: 'quick-action',
      title: 'Quick Actions',
      description: 'Post Room, Browse Rooms, Request Room',
      icon: 'sparkles',
      color: 'from-green-500 to-emerald-600',
      position: { x: 0, y: 1 },
      size: 'large',
      visible: true
    },
    {
      id: 'schedule-card',
      type: 'schedule',
      title: 'Schedule & Rooms',
      description: 'Your classes and available rooms',
      icon: 'calendar',
      color: 'from-blue-500 to-purple-600',
      position: { x: 0, y: 2 },
      size: 'medium',
      visible: true
    },
    {
      id: 'room-availability',
      type: 'room-info',
      title: 'Room Availability',
      description: 'Available rooms and your posts',
      icon: 'book',
      color: 'from-emerald-500 to-teal-600',
      position: { x: 1, y: 2 },
      size: 'medium',
      visible: true
    },
    {
      id: 'classes-card',
      type: 'schedule',
      title: 'Your Classes',
      description: 'Today\'s schedule',
      icon: 'users',
      color: 'from-orange-500 to-red-600',
      position: { x: 0, y: 3 },
      size: 'large',
      visible: true
    }
  ]);

  const username = localStorage.getItem('username') || '';
  const navigate = useNavigate();

  // Load dashboard settings on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('dashboardSettings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setDashboardCards(parsedSettings);
      } catch (error) {
        console.error('Error parsing dashboard settings:', error);
      }
    }
  }, []);


  // Listen for storage changes and custom events to update dashboard in real-time
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'dashboardSettings' && e.newValue) {
        try {
          const parsedSettings = JSON.parse(e.newValue);
          setDashboardCards(parsedSettings);
        } catch (error) {
          console.error('Error parsing updated dashboard settings:', error);
        }
      }
    };

    const handleCustomEvent = (e: CustomEvent) => {
      if (e.detail && e.detail.settings) {
        setDashboardCards(e.detail.settings);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('dashboardSettingsUpdated', handleCustomEvent as EventListener);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('dashboardSettingsUpdated', handleCustomEvent as EventListener);
    };
  }, []);

  // Debug function to log data - Commented out for production
  // const debugData = () => {
  //   console.log('Room Posts:', roomPosts);
  //   console.log('Room Posts by Username:', roomPostsByUserName);
  //   console.log('Dashboard Entries:', dashboardEntries);
  //   console.log('Selected Day:', selectedDay);
  //   console.log('Rooms for Selected Day:', getRoomsForSelectedDay());
  // };

  // Test API endpoints function - Commented out for production
  // const testAPIEndpoints = async () => {
  //   console.log('Testing API endpoints...');
  //   
  //   try {
  //     // Test fetchRoomPosts
  //     console.log('Testing fetchRoomPosts...');
  //     const roomPostsTest = await fetchRoomPosts();
  //     console.log('✅ fetchRoomPosts success:', roomPostsTest?.length || 0, 'rooms');
  //     
  //     // Test getBookedRoomsByUsername
  //     if (username) {
  //       console.log('Testing getBookedRoomsByUsername...');
  //       const bookedRoomsTest = await getBookedRoomsByUsername(username);
  //       console.log('✅ getBookedRoomsByUsername success:', bookedRoomsTest?.length || 0, 'booked rooms');
  //       
  //       // Test getDashboardEntriesByUsername
  //       console.log('Testing getDashboardEntriesByUsername...');
  //       const dashboardEntriesTest = await getDashboardEntriesByUsername(username);
  //       console.log('✅ getDashboardEntriesByUsername success:', dashboardEntriesTest?.length || 0, 'entries');
  //     }
  //     
  //     console.log('🎉 All API tests passed!');
  //   } catch (error) {
  //     console.error('❌ API test failed:', error);
  //   }
  // };

  // Add debug logging when data changes - Commented out for production
  // useEffect(() => {
  //   if (roomPosts.length > 0) {
  //     console.log('Room posts loaded:', roomPosts.length);
  //     debugData();
  //   }
  // }, [roomPosts, selectedDay]);
  // One-time welcome banner after login
  useEffect(() => {
    const shouldShow = sessionStorage.getItem('showWelcomeOnce');
    if (shouldShow === 'true') {
      setShowWelcome(true);
      sessionStorage.removeItem('showWelcomeOnce');
    }
  }, []);



  // Fetch user's booked rooms
  useEffect(() => {
    const getRoomPostsByUserName = async () => {
      try {
        const data = await getBookedRoomsByUsername(username);
        console.log('Fetched user booked rooms from API:', data);
        setRoomPostsByUserName(data || []);
      } catch (error) {
        console.error('Error fetching room posts:', error);
        setRoomPostsByUserName([]);
      } finally {
        setLoadingBooked(false);
      }
    };
    if (username) {
      getRoomPostsByUserName();
    }
  }, [username]);

  // Fetch all room posts
  useEffect(() => {
    const getRoomPosts = async () => {
      try {
        const data = await fetchRoomPosts();
        console.log('Fetched room posts from API:', data);
        setRoomPosts(data || []);
      } catch (error) {
        console.error('Error fetching room posts:', error);
        setRoomPosts([]);
      } finally {
        setLoadingPosts(false);
      }
    };
    getRoomPosts();
  }, []);

  // Fetch dashboard entries for notifications
  useEffect(() => {
    const fetchEntries = async () => {
      try {
        if (username) {
          const data = await getDashboardEntriesByUsername(username);
          console.log('Fetched dashboard entries from API:', data);
          setDashboardEntries(data || []);
        }
      } catch (error) {
        console.error('Error fetching dashboard entries:', error);
        setDashboardEntries([]);
      } finally {
        setLoadingEntries(false);
      }
    };
    if (username) {
      fetchEntries();
    }
  }, [username]);

  // Refresh function to reload all data - Commented out for production
  // const refreshData = async () => {
  //   setLoadingPosts(true);
  //   setLoadingBooked(true);
  //   setLoadingEntries(true);
  //   
  //   try {
  //     const [roomPostsData, bookedRoomsData, entriesData] = await Promise.all([
  //       fetchRoomPosts(),
  //       username ? getBookedRoomsByUsername(username) : Promise.resolve([]),
  //       username ? getDashboardEntriesByUsername(username) : Promise.resolve([])
  //     ]);
  //     
  //     setRoomPosts(roomPostsData || []);
  //     setRoomPostsByUserName(bookedRoomsData || []);
  //     setDashboardEntries(entriesData || []);
  //     
  //     console.log('Data refreshed successfully');
  //   } catch (error) {
  //     console.error('Error refreshing data:', error);
  //   } finally {
  //     setLoadingPosts(false);
  //     setLoadingBooked(false);
  //     setLoadingEntries(false);
  //   }
  // };

  const handleDeleteEntry = async (id: number) => {
    try {
      await deleteDashboardEntry(id);
      setDashboardEntries((prev) => prev.filter((entry) => entry.id !== id));
    } catch (error) {
      console.error('Error deleting entry:', error);
    }
  };

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  // Helper function to get card color
  const getCardColor = (cardId: string, defaultColor: string = 'from-blue-500 to-purple-600') => {
    const card = dashboardCards.find(c => c.id === cardId);
    return card?.color || defaultColor;
  };

  // Helper function to get icon component from string
  const getIconComponent = (iconName: string) => {
    const iconProps = { className: "w-6 h-6" };
    switch (iconName) {
      case 'star': return <StarIcon {...iconProps} />;
      case 'layout': return <SparklesIcon {...iconProps} />;
      case 'calendar': return <CalendarIcon {...iconProps} />;
      case 'book': return <BookOpenIcon {...iconProps} />;
      case 'users': return <UsersIcon {...iconProps} />;
      case 'package': return <PackageIcon {...iconProps} />;
      case 'door': return <DoorOpenIcon {...iconProps} />;
      case 'sparkles': return <SparklesIcon {...iconProps} />;
      default: return <StarIcon {...iconProps} />;
    }
  };


  // Get rooms available for selected date
  const getRoomsForSelectedDate = () => {
    if (!roomPosts || roomPosts.length === 0) return [];
    
    return roomPosts.filter(post => {
      try {
        let postDate;
        if (typeof post.date === 'string') {
          postDate = new Date(post.date);
        } else {
          postDate = new Date(post.date);
        }
        
        if (isNaN(postDate.getTime())) {
          console.warn('Invalid date format for room post:', post.date);
          return false;
        }
        
        const postDateString = postDate.toISOString().split('T')[0];
        return postDateString === selectedDate;
      } catch (error) {
        console.error('Error parsing date for room post:', post.date, error);
        return false;
      }
    });
  };

  const totalRoomPosts = roomPosts.length - roomPostsByUserName.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 relative overflow-hidden" id='main-dashboard'>
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-cyan-400/20 to-blue-600/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-purple-400/10 to-pink-600/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '4s'}}></div>
      </div>

      <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-lg">
                  <SparklesIcon className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    {username ? `Welcome back, ${username}!` : 'Welcome to Dashboard'}
                  </h1>
                  <p className="text-gray-600 text-lg">Your personalized faculty hub</p>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-r from-green-400 to-blue-500 rounded-lg">
                    <ClockIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-800">
                      {new Date().toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    <div className="text-sm text-gray-600">
                      {new Date().toLocaleDateString([], {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-r from-purple-400 to-pink-500 rounded-lg">
                    <TrendingUpIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-gray-800">{totalRoomPosts}</div>
                    <div className="text-sm text-gray-600">Available Rooms</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

            {showWelcome && dashboardCards.find(card => card.id === 'welcome-card' && card.visible) && (
              <div className="mb-8">
                <div className={`bg-gradient-to-r ${getCardColor('welcome-card', 'from-green-400/20 to-blue-500/20')} backdrop-blur-sm rounded-2xl border border-green-200/50 p-6 shadow-lg`}>
                  <div className="flex items-center gap-4">
                    <div className={`p-3 bg-gradient-to-r ${getCardColor('welcome-card', 'from-green-400 to-blue-500')} rounded-xl`}>
                      {getIconComponent(dashboardCards.find(c => c.id === 'welcome-card')?.icon || 'star')}
                    </div>
                    <div>
                      <p className="font-bold text-lg text-gray-800">Welcome back{username ? `, ${username}` : ''}!</p>
                      <p className="text-gray-600">You're all set. Let's make today productive! 🚀</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

      {/* Debug Panel - Commented out for production */}
      {/* {showDebug && (
        <div className="mb-6 bg-gray-900 text-white p-4 rounded-lg text-xs">
          <h3 className="font-bold mb-2">Debug Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="font-semibold">Room Posts:</p>
              <p>Total: {roomPosts.length}</p>
              <p>Loading: {loadingPosts ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <p className="font-semibold">User Booked:</p>
              <p>Count: {roomPostsByUserName.length}</p>
              <p>Loading: {loadingBooked ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <p className="font-semibold">Dashboard Entries:</p>
              <p>Count: {dashboardEntries.length}</p>
              <p>Loading: {loadingEntries ? 'Yes' : 'No'}</p>
            </div>
          </div>
          <div className="mt-2">
            <p className="font-semibold">Selected Day: {selectedDay}</p>
            <p>Rooms for {selectedDay}: {getRoomsForSelectedDay().length}</p>
            <p>Available Rooms (Total): {totalRoomPosts}</p>
          </div>
          <div className="mt-2 flex gap-2">
            <button 
              onClick={debugData}
              className="px-2 py-1 bg-blue-600 rounded text-xs hover:bg-blue-700"
            >
              Log Data
            </button>
            <button 
              onClick={testAPIEndpoints}
              className="px-2 py-1 bg-green-600 rounded text-xs hover:bg-green-700"
            >
              Test APIs
            </button>
          </div>
        </div>
      )} */}

            {/* Enhanced Action Cards */}
            {dashboardCards.find(card => card.id === 'action-cards' && card.visible) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Post Room Card */}
          <div 
            className="group relative bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-500 cursor-pointer transform hover:-translate-y-2 hover:scale-105"
            onClick={() => handleNavigation('/dashboard/post-room')}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${getCardColor('action-cards', 'from-blue-500/10 to-purple-600/10')} rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
            <div className="relative z-10">
              <div className="flex items-center mb-6">
                <div className={`p-4 bg-gradient-to-r ${getCardColor('action-cards', 'from-blue-500 to-purple-600')} rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300`}>
                  <PlusIcon size={28} className="text-white" />
                </div>
                <h2 className="text-xl font-bold ml-4 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Post Room</h2>
              </div>
              <p className="text-gray-600 mb-6 text-lg leading-relaxed">Share your available room with the faculty community</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center text-blue-600 font-semibold group-hover:text-blue-700 transition-colors">
                  <span className="text-lg">Post Room</span>
                  <ArrowRightIcon size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                  <DoorOpenIcon size={20} className="text-blue-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Available Rooms Card */}
          <div 
            className="group relative bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-500 cursor-pointer transform hover:-translate-y-2 hover:scale-105"
            onClick={() => handleNavigation('/dashboard/booking')}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${getCardColor('action-cards', 'from-green-500/10 to-emerald-600/10')} rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
            <div className="relative z-10">
              <div className="flex items-center mb-6">
                <div className={`p-4 bg-gradient-to-r ${getCardColor('action-cards', 'from-green-500 to-emerald-600')} rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300`}>
                  <BookOpenIcon size={28} className="text-white" />
                </div>
                    <h2 className="text-xl font-bold ml-4 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Browse Available Rooms</h2>
              </div>
              <p className="text-gray-600 mb-6 text-lg leading-relaxed">Discover and book rooms posted by faculty</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center text-green-600 font-semibold group-hover:text-green-700 transition-colors">
                  <span className="text-lg">Browse Rooms</span>
                  <ArrowRightIcon size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                    <BookOpenIcon size={20} className="text-green-600" />
                  </div>
                  <div className="text-3xl font-bold text-green-600 group-hover:text-green-700 transition-colors">
                    {totalRoomPosts}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Request Room Card */}
          <div 
            className="group relative bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-500 cursor-pointer transform hover:-translate-y-2 hover:scale-105"
            onClick={() => handleNavigation('/dashboard/new-room-request')}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${getCardColor('action-cards', 'from-purple-500/10 to-pink-600/10')} rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
            <div className="relative z-10">
              <div className="flex items-center mb-6">
                <div className={`p-4 bg-gradient-to-r ${getCardColor('action-cards', 'from-purple-500 to-pink-600')} rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300`}>
                  <PackageIcon size={28} className="text-white" />
                </div>
                    <h2 className="text-xl font-bold ml-4 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Request a Room</h2>
              </div>
              <p className="text-gray-600 mb-6 text-lg leading-relaxed">Submit a request for a specific room</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center text-purple-600 font-semibold group-hover:text-purple-700 transition-colors">
                  <span className="text-lg">Make Request</span>
                  <ArrowRightIcon size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                  <PackageIcon size={20} className="text-purple-600" />
                </div>
              </div>
                </div>
              </div>
            </div>
            )}

            {/* Enhanced Info Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
              {/* Enhanced Schedule & Rooms Card */}
              {dashboardCards.find(card => card.id === 'schedule-card' && card.visible) && (
              <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-white/20">
                <div className="flex items-center mb-6">
                  <div className={`p-3 bg-gradient-to-r ${getCardColor('schedule-card', 'from-blue-500 to-purple-600')} rounded-2xl shadow-lg`}>
                    <CalendarIcon size={28} className="text-white" />
                  </div>
                  <h2 className="text-2xl font-bold ml-4 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Schedule & Rooms</h2>
                </div>
            
            {/* Enhanced Filter Section */}
            <div className="space-y-4 mb-6">
              {/* View Type Toggle */}
              <div className="flex items-center gap-4 mb-4">
                <span className="text-sm font-semibold text-gray-700">View:</span>
                <button
                  onClick={() => setViewType('day')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    viewType === 'day' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Day View
                </button>
                <button
                  onClick={() => setViewType('week')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    viewType === 'week' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Week View
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                {viewType === 'day' ? (
                  <div className="flex-1">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <FilterIcon className="w-4 h-4 inline mr-2" />
                      Filter by Day
                    </label>
                    <select
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white/80 backdrop-blur-sm"
                      value={selectedDay}
                      onChange={(e) => setSelectedDay(e.target.value)}
                    >
                      {[
                        'Monday',
                        'Tuesday',
                        'Wednesday',
                        'Thursday',
                        'Friday',
                        'Saturday',
                        'Sunday',
                      ].map((day) => (
                        <option key={day} value={day}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="flex-1">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <CalendarIcon className="w-4 h-4 inline mr-2" />
                      Week Navigation
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigateWeek('prev')}
                        className="p-2 hover:bg-blue-100 rounded-lg transition-colors border border-gray-200"
                      >
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      <span className="text-sm font-medium text-gray-700 px-3 py-2 bg-gray-50 rounded-lg">
                        {getWeekRange().start} - {getWeekRange().end}
                      </span>
                      <button
                        onClick={() => navigateWeek('next')}
                        className="p-2 hover:bg-blue-100 rounded-lg transition-colors border border-gray-200"
                      >
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <CalendarDaysIcon className="w-4 h-4 inline mr-2" />
                    Filter by Date
                  </label>
                  <input
                    type="date"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all bg-white/80 backdrop-blur-sm"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
              </div>
            </div>
            
            {/* Enhanced Stats Section */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-4 border border-blue-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500 rounded-lg">
                    <UsersIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Your Classes</p>
                    {loadingEntries ? (
                      <div className="h-6 w-8 bg-gray-200 animate-pulse rounded" />
                    ) : (
                      <p className="text-2xl font-bold text-blue-600">
                        {dashboardEntries.filter((entry) => entry.day === selectedDay).length}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500 rounded-lg">
                    <CalendarIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Available Rooms</p>
                    {loadingPosts ? (
                      <div className="h-6 w-8 bg-gray-200 animate-pulse rounded" />
                    ) : (
                      <p className="text-2xl font-bold text-green-600">
                        {getRoomsForSelectedDate().length}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Enhanced Room Display */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800">Rooms for {formatDateFromString(selectedDate)}</h3>
                <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  {loadingPosts ? 'Loading...' : `${getRoomsForSelectedDate().length} rooms`}
                </span>
              </div>
              
              {loadingPosts ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="h-16 bg-gray-200 animate-pulse rounded-xl" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {getRoomsForSelectedDate().length > 0 ? (
                    <>
                      {getRoomsForSelectedDate().slice(0, 4).map((room) => (
                        <div key={room.id} className="group bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-2xl border border-blue-100 hover:shadow-lg transition-all duration-300 hover:scale-105">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-blue-500 rounded-lg">
                                  <DoorOpenIcon className="w-4 h-4 text-white" />
                                </div>
                                <h4 className="font-bold text-blue-800 text-lg">{room.room}</h4>
                                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-semibold">
                                  {room.capacity} people
                                </span>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <div className="flex items-center gap-1">
                                  <ClockIcon className="w-4 h-4" />
                                  {room.startTime} - {room.endTime}
                                </div>
                                <div className="flex items-center gap-1">
                                  <UsersIcon className="w-4 h-4" />
                                  by {room.postedBy}
                                </div>
                              </div>
                              {room.description && (
                                <p className="text-sm text-gray-500 mt-1 truncate" title={room.description}>
                                  {room.description}
                                </p>
                              )}
                            </div>
                            <div className="p-2 bg-white rounded-lg shadow-sm group-hover:shadow-md transition-shadow">
                              <ArrowRightIcon className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
                            </div>
                          </div>
                        </div>
                      ))}
                      {getRoomsForSelectedDate().length > 4 && (
                        <button 
                          onClick={() => handleNavigation('/dashboard/booking')}
                          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 rounded-2xl hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                        >
                          View all {getRoomsForSelectedDate().length} rooms
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <div className="p-4 bg-gray-100 rounded-2xl inline-block mb-4">
                        <CalendarIcon className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500 mb-4">No rooms available for {formatDateFromString(selectedDate)}</p>
                      <button 
                        onClick={() => handleNavigation('/dashboard/post-room')}
                        className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold px-6 py-2 rounded-xl hover:shadow-lg transition-all duration-300"
                      >
                        Post a room
                      </button>
                    </div>
                  )}
                </div>
              )}
                </div>
              </div>
              )}

              {/* Enhanced Room Availability Card */}
              {dashboardCards.find(card => card.id === 'room-availability' && card.visible) && (
              <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-white/20">
                <div className="flex items-center mb-6">
                  <div className={`p-3 bg-gradient-to-r ${getCardColor('room-availability', 'from-emerald-500 to-teal-600')} rounded-2xl shadow-lg`}>
                    <BookOpenIcon size={28} className="text-white" />
                  </div>
                  <h2 className="text-2xl font-bold ml-4 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Room Availability</h2>
                </div>
            
            {loadingPosts || loadingBooked ? (
              <div className="space-y-4">
                <div className="h-12 w-24 bg-gray-200 animate-pulse rounded-xl" />
                <div className="h-6 w-48 bg-gray-200 animate-pulse rounded" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-6 mb-6">
                  <div 
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100 text-center cursor-pointer hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                    onClick={() => {
                      const classesSection = document.getElementById('classes-section');
                      if (classesSection) {
                        classesSection.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                  >
                    <div className="p-3 bg-blue-500 rounded-xl inline-block mb-3">
                      <BookOpenIcon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-blue-600 mb-1">{getFilteredEntries().length}</p>
                    <p className="text-sm font-semibold text-gray-700">Your Classes</p>
                  </div>
                  
                  <div 
                    className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100 text-center cursor-pointer hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                    onClick={() => handleNavigation('/dashboard/booking')}
                  >
                    <div className="p-3 bg-green-500 rounded-xl inline-block mb-3">
                      <UsersIcon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-green-600 mb-1">
                      {selectedDate ? getFilteredRoomPosts().length : roomPosts.length}
                    </p>
                    <p className="text-sm font-semibold text-gray-700">Available Rooms</p>
                  </div>
                  
                  <div 
                    className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100 text-center cursor-pointer hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                    onClick={() => handleNavigation('/dashboard/post-room')}
                  >
                    <div className="p-3 bg-purple-500 rounded-xl inline-block mb-3">
                      <PackageIcon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-purple-600 mb-1">{roomPostsByUserName.length}</p>
                    <p className="text-sm font-semibold text-gray-700">Your Posts</p>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6 border border-gray-100">
                    <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl inline-block mb-4">
                      <ZapIcon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-lg font-semibold text-gray-700 mb-2">
                      {selectedDate 
                        ? `Rooms for ${formatDateFromString(selectedDate)}`
                        : 'Select a date to view rooms'
                      }
                    </p>
                    {getFilteredRoomPosts().length > 0 ? (
                      <button 
                        onClick={() => handleNavigation('/dashboard/booking')}
                        className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                      >
                        Browse all rooms
                      </button>
                    ) : (
                      <div className="text-center py-8">
                        <div className="p-4 bg-gray-100 rounded-2xl inline-block mb-4">
                          <CalendarIcon className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500">
                          {selectedDate 
                            ? `No rooms available for ${formatDateFromString(selectedDate)}`
                            : 'Please select a date to see available rooms'
                          }
                        </p>
                        <button 
                          onClick={() => handleNavigation('/dashboard/post-room')}
                          className="mt-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                        >
                          Post a room
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
              )}
        </div>

        {/* Enhanced Classes Section */}
        {dashboardCards.find(card => card.id === 'classes-card' && card.visible) && (
            <div id="classes-section" className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 bg-gradient-to-r ${getCardColor('classes-card', 'from-orange-500 to-red-600')} rounded-2xl shadow-lg`}>
                    <CalendarIcon size={28} className="text-white" />
                  </div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  Your Classes
                </h2>
                <p className="text-gray-600">
                  {viewType === 'week' 
                    ? `Schedule for ${getWeekRange().start} - ${getWeekRange().end}`
                    : `Schedule for ${selectedDay}`
                  }
                </p>
              </div>
            </div>
            {loadingEntries && (
              <div className="h-8 w-32 bg-gray-200 animate-pulse rounded-xl" />
            )}
          </div>
          
          {loadingEntries ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="bg-gray-100 rounded-2xl p-6">
                  <div className="space-y-3">
                    <div className="h-5 w-3/4 bg-gray-200 animate-pulse rounded" />
                    <div className="h-4 w-1/2 bg-gray-200 animate-pulse rounded" />
                    <div className="h-4 w-1/3 bg-gray-200 animate-pulse rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : getFilteredEntries().length === 0 ? (
            <div className="text-center py-12">
              <div className="p-6 bg-gray-100 rounded-2xl inline-block mb-6">
                <CalendarIcon className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No classes scheduled</h3>
              <p className="text-gray-500">
                {viewType === 'week' 
                  ? `You have no classes scheduled for ${getWeekRange().start} - ${getWeekRange().end}.`
                  : `You have no classes scheduled for ${selectedDay}.`
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {getFilteredEntries()
                .map((entry) => (
                  <div
                    key={entry.id}
                    className="group bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-2xl border border-orange-100 hover:shadow-lg transition-all duration-300"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-3">
                          <div className="p-2 bg-orange-500 rounded-lg">
                            <DoorOpenIcon className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-gray-800">Room {entry.room}</h3>
                            <p className="text-sm text-gray-600">{entry.subject}</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <CalendarIcon className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-600">{entry.date}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <ClockIcon className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-600">{entry.startTime} - {entry.endTime}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <UsersIcon className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-600">{entry.day}</span>
                          </div>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="p-3 bg-red-100 hover:bg-red-200 text-red-600 rounded-xl transition-all duration-300 group-hover:scale-110"
                        title="Delete class"
                      >
                        <Trash2Icon size={20} />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
        )}
        
        {/* Enhanced Footer */}
        <div className="mt-10 text-center">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                <SparklesIcon className="w-5 h-5 text-white" />
              </div>
              <p className="text-gray-600 font-semibold">
                &copy; {new Date().getFullYear()} Tech Innovators. All rights reserved.
              </p>
            </div>
            <p className="text-sm text-gray-500">Built with ❤️ for the faculty community</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;

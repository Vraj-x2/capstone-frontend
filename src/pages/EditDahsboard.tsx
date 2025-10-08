import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PaletteIcon,
  EyeIcon,
  EyeOffIcon,
  BookOpenIcon,
  PackageIcon,
  DoorOpenIcon,
  UsersIcon,
  SparklesIcon,
  StarIcon,
  LayoutIcon,
  SettingsIcon,
  RotateCcwIcon,
  SaveIcon,
  CalendarIcon,
  PlusIcon
} from 'lucide-react';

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

const EditDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'customize' | 'preview'>('customize');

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
      icon: 'layout',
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

  // Helper function to get icon component from string
  const getIconComponent = (iconName: string) => {
    const iconProps = { className: "w-6 h-6" };
    switch (iconName) {
      case 'star': return <StarIcon {...iconProps} />;
      case 'layout': return <LayoutIcon {...iconProps} />;
      case 'calendar': return <CalendarIcon {...iconProps} />;
      case 'book': return <BookOpenIcon {...iconProps} />;
      case 'users': return <UsersIcon {...iconProps} />;
      case 'package': return <PackageIcon {...iconProps} />;
      case 'door': return <DoorOpenIcon {...iconProps} />;
      case 'sparkles': return <SparklesIcon {...iconProps} />;
      default: return <StarIcon {...iconProps} />;
    }
  };

  // Load dashboard settings from localStorage on component mount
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

  // Dashboard customization functions
  const toggleCardVisibility = (cardId: string) => {
    setDashboardCards(cards => 
      cards.map(card => 
        card.id === cardId ? { ...card, visible: !card.visible } : card
      )
    );
  };

  const changeCardColor = (cardId: string, newColor: string) => {
    setDashboardCards(cards => 
      cards.map(card => 
        card.id === cardId ? { ...card, color: newColor } : card
      )
    );
  };

  const changeCardSize = (cardId: string, newSize: 'small' | 'medium' | 'large') => {
    setDashboardCards(cards => 
      cards.map(card => 
        card.id === cardId ? { ...card, size: newSize } : card
      )
    );
  };

  const resetDashboard = () => {
    if (window.confirm('Are you sure you want to reset the dashboard to default settings?')) {
      setDashboardCards([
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
          icon: 'layout',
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
    }
  };

  const saveDashboardSettings = () => {
    localStorage.setItem('dashboardSettings', JSON.stringify(dashboardCards));
    
    // Dispatch custom event to notify dashboard of changes
    const event = new CustomEvent('dashboardSettingsUpdated', {
      detail: { settings: dashboardCards }
    });
    window.dispatchEvent(event);
    
    alert('Dashboard settings saved successfully!');
  };

  const colorOptions = [
    'from-blue-500 to-purple-600',
    'from-green-500 to-emerald-600',
    'from-purple-500 to-pink-600',
    'from-orange-500 to-red-600',
    'from-cyan-500 to-blue-600',
    'from-emerald-500 to-teal-600',
    'from-pink-500 to-rose-600',
    'from-indigo-500 to-purple-600'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-lg">
              <SettingsIcon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Dashboard Customization
              </h1>
              <p className="text-gray-600 text-lg">Customize your dashboard layout and appearance</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mb-8">
        <div className="flex space-x-1 bg-white/80 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-white/20 max-w-md mx-auto">
          <button
            onClick={() => setActiveTab('customize')}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
              activeTab === 'customize'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <PaletteIcon className="w-5 h-5" />
            Customize Dashboard
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
              activeTab === 'preview'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <EyeIcon className="w-5 h-5" />
            Preview
          </button>
        </div>
      </div>

      {/* Tab Content */}

      {activeTab === 'customize' && (
        <div className="space-y-8">
          {/* Dashboard Cards Customization */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl shadow-lg">
                  <PaletteIcon className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold ml-4 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  Dashboard Cards
                </h2>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={resetDashboard}
                  className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white px-4 py-2 rounded-xl transition-all duration-300 flex items-center gap-2"
                >
                  <RotateCcwIcon className="w-4 h-4" />
                  Reset
                </button>
                <button
                  onClick={saveDashboardSettings}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-4 py-2 rounded-xl transition-all duration-300 flex items-center gap-2"
                >
                  <SaveIcon className="w-4 h-4" />
                  Save Settings
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dashboardCards.map((card) => (
                <div
                  key={card.id}
                  className={`bg-gradient-to-r ${card.color} p-6 rounded-2xl shadow-lg border border-white/20 transition-all duration-300 ${
                    !card.visible ? 'opacity-50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/20 rounded-lg">
                        {getIconComponent(card.icon)}
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-lg">{card.title}</h3>
                        <p className="text-white/80 text-sm">{card.description}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleCardVisibility(card.id)}
                      className={`p-2 rounded-lg transition-all duration-300 ${
                        card.visible 
                          ? 'bg-white/20 text-white hover:bg-white/30' 
                          : 'bg-white/10 text-white/50 hover:bg-white/20'
                      }`}
                    >
                      {card.visible ? <EyeIcon className="w-4 h-4" /> : <EyeOffIcon className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Size Selection */}
                    <div>
                      <label className="block text-white/80 text-sm font-semibold mb-2">Size</label>
                      <div className="flex gap-2">
                        {(['small', 'medium', 'large'] as const).map((size) => (
                          <button
                            key={size}
                            onClick={() => changeCardSize(card.id, size)}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all duration-300 ${
                              card.size === size
                                ? 'bg-white text-gray-800'
                                : 'bg-white/20 text-white hover:bg-white/30'
                            }`}
                          >
                            {size.charAt(0).toUpperCase() + size.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color Selection */}
                    <div>
                      <label className="block text-white/80 text-sm font-semibold mb-2">Color Theme</label>
                      <div className="grid grid-cols-4 gap-2">
                        {colorOptions.map((color) => (
                          <button
                            key={color}
                            onClick={() => changeCardColor(card.id, color)}
                            className={`w-8 h-8 rounded-lg bg-gradient-to-r ${color} border-2 transition-all duration-300 ${
                              card.color === color ? 'border-white scale-110' : 'border-white/30 hover:scale-105'
                            }`}
                            title={color}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'preview' && (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl shadow-lg">
                <EyeIcon className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold ml-4 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Dashboard Preview
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {dashboardCards.filter(card => card.visible).length} cards visible
              </div>
              <button
                onClick={() => {
                  try {
                    // Save to localStorage
                    localStorage.setItem('dashboardSettings', JSON.stringify(dashboardCards));
                    
                    // Trigger a custom event to notify other components
                    window.dispatchEvent(new CustomEvent('dashboardSettingsUpdated', {
                      detail: { settings: dashboardCards }
                    }));
                    
                    // Show success message
                    alert('🎉 Dashboard settings saved successfully!\n\nYour main dashboard will now reflect these changes. You can navigate back to the dashboard to see your customizations in action.');
                  } catch (error) {
                    console.error('Error saving dashboard settings:', error);
                    alert('❌ Error saving dashboard settings. Please try again.');
                  }
                }}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Save Dashboard
              </button>
            </div>
          </div>

          {/* Mini Dashboard Preview */}
          <div className="bg-gradient-to-br from-indigo-50 via-white to-cyan-50 rounded-2xl p-4 border border-gray-200">
            <div className="text-center mb-4">
              <p className="text-sm text-gray-600 font-medium">Mini Dashboard Preview</p>
              <p className="text-xs text-gray-500">This is how your dashboard will look</p>
            </div>
            
            <div className="space-y-3 scale-75 origin-top">
              {/* Mini Header */}
              {dashboardCards.find(card => card.id === 'welcome-card' && card.visible) && (
                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-white/20">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                      <SparklesIcon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-gray-800">Welcome back, {localStorage.getItem('username') || 'User'}!</h3>
                      <p className="text-xs text-gray-600">Your personalized faculty hub</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Mini Action Cards */}
              {dashboardCards.find(card => card.id === 'action-cards' && card.visible) && (
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-white/20 text-center">
                    <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg mx-auto mb-2 w-fit">
                      <PlusIcon className="w-4 h-4 text-white" />
                    </div>
                    <h4 className="text-xs font-bold text-gray-800">Post Room</h4>
                  </div>
                  <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-white/20 text-center">
                    <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg mx-auto mb-2 w-fit">
                      <BookOpenIcon className="w-4 h-4 text-white" />
                    </div>
                    <h4 className="text-xs font-bold text-gray-800">Browse Rooms</h4>
                  </div>
                  <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-white/20 text-center">
                    <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg mx-auto mb-2 w-fit">
                      <PackageIcon className="w-4 h-4 text-white" />
                    </div>
                    <h4 className="text-xs font-bold text-gray-800">Request Room</h4>
                  </div>
                </div>
              )}

              {/* Mini Info Cards */}
              <div className="grid grid-cols-2 gap-2">
                {/* Mini Schedule Card */}
                {dashboardCards.find(card => card.id === 'schedule-card' && card.visible) && (
                  <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-white/20">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                        <CalendarIcon className="w-3 h-3 text-white" />
                      </div>
                      <h4 className="text-xs font-bold text-gray-800">Schedule & Rooms</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-1 mb-2">
                      <div className="bg-blue-50 rounded-lg p-2 text-center">
                        <p className="text-xs font-bold text-blue-600">3</p>
                        <p className="text-xs text-gray-600">Classes</p>
                      </div>
                      <div className="bg-green-50 rounded-lg p-2 text-center">
                        <p className="text-xs font-bold text-green-600">5</p>
                        <p className="text-xs text-gray-600">Rooms</p>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <p className="text-xs text-gray-600">Room 101 - 10:00 AM</p>
                    </div>
                  </div>
                )}

                {/* Mini Room Availability Card */}
                {dashboardCards.find(card => card.id === 'room-availability' && card.visible) && (
                  <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-white/20">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-1 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-lg">
                        <BookOpenIcon className="w-3 h-3 text-white" />
                      </div>
                      <h4 className="text-xs font-bold text-gray-800">Room Availability</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-1 mb-2">
                      <div className="bg-blue-50 rounded-lg p-2 text-center">
                        <p className="text-xs font-bold text-blue-600">5</p>
                        <p className="text-xs text-gray-600">Available</p>
                      </div>
                      <div className="bg-green-50 rounded-lg p-2 text-center">
                        <p className="text-xs font-bold text-green-600">2</p>
                        <p className="text-xs text-gray-600">Your Posts</p>
                      </div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-2 text-center">
                      <p className="text-xs text-gray-600">Browse all rooms</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Mini Classes Section */}
              {dashboardCards.find(card => card.id === 'classes-card' && card.visible) && (
                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-white/20">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg">
                      <CalendarIcon className="w-3 h-3 text-white" />
                    </div>
                    <h4 className="text-xs font-bold text-gray-800">Your Classes</h4>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1 bg-orange-500 rounded">
                        <DoorOpenIcon className="w-2 h-2 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-800">Room 201</p>
                        <p className="text-xs text-gray-600">09:00 - 11:00</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-4 text-center">
              <p className="text-xs text-gray-500">
                {dashboardCards.filter(card => card.visible).length} of {dashboardCards.length} cards visible
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditDashboard;

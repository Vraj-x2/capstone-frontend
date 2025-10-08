import React, { useState } from 'react';
import { UserIcon, CameraIcon, LinkedinIcon, TwitterIcon, SaveIcon, EyeIcon, EyeOffIcon } from 'lucide-react';

interface SocialLink {
  platform: string;
  url: string;
}

interface ProfileData {
  title: string;
  department: string;
  email: string;
  phone: string;
  officeLocation: string;
  officeHours: string;
  bio: string;
  expertise: string[];
  socialLinks: SocialLink[];
  privacySettings: {
    phone: boolean;
    email: boolean;
    officeHours: boolean;
  };
}

const AdminProfile: React.FC = () => {
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>({
    title: 'System Administrator',
    department: 'IT Administration',
    email: 'admin@sheridancollege.ca',
    phone: '+1 (905) 459-7533',
    officeLocation: 'Admin Office, Main Building',
    officeHours: 'Monday - Friday 9:00 AM - 5:00 PM',
    bio: 'System administrator responsible for managing the faculty room booking system and maintaining system integrity.',
    expertise: ['System Administration', 'Database Management', 'User Management', 'Security'],
    socialLinks: [{
      platform: 'LinkedIn',
      url: 'https://linkedin.com/in/admin'
    }],
    privacySettings: {
      phone: false,
      email: true,
      officeHours: true
    }
  });

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePrivacyToggle = (field: keyof ProfileData['privacySettings']) => {
    setProfileData(prev => ({
      ...prev,
      privacySettings: {
        ...prev.privacySettings,
        [field]: !prev.privacySettings[field]
      }
    }));
  };

  const handleSave = () => {
    setIsEditing(false);
    // Save logic here
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Admin Profile</h1>
        <p className="text-gray-600">
          Manage your administrator account and system settings
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Profile Information */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between mb-6">
              <h2 className="text-lg font-semibold">Profile Information</h2>
              <button 
                onClick={() => setIsEditing(!isEditing)} 
                className="text-blue-600 hover:text-blue-800"
              >
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input 
                    type="text" 
                    value={profileData.title} 
                    disabled={!isEditing} 
                    className="w-full border rounded-md p-2" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department
                  </label>
                  <input 
                    type="text" 
                    value={profileData.department} 
                    disabled={!isEditing} 
                    className="w-full border rounded-md p-2" 
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="text-md font-medium">Contact Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <div className="flex items-center">
                      <input 
                        type="email" 
                        value={profileData.email} 
                        disabled={!isEditing} 
                        className="w-full border rounded-md p-2" 
                      />
                      <button onClick={() => handlePrivacyToggle('email')} className="ml-2">
                        {profileData.privacySettings.email ? 
                          <EyeIcon className="text-green-600" size={20} /> : 
                          <EyeOffIcon className="text-gray-400" size={20} />
                        }
                      </button>
                    </div>
                  </div>
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <div className="flex items-center">
                      <input 
                        type="tel" 
                        value={profileData.phone} 
                        disabled={!isEditing} 
                        className="w-full border rounded-md p-2" 
                      />
                      <button onClick={() => handlePrivacyToggle('phone')} className="ml-2">
                        {profileData.privacySettings.phone ? 
                          <EyeIcon className="text-green-600" size={20} /> : 
                          <EyeOffIcon className="text-gray-400" size={20} />
                        }
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Office Information */}
              <div className="space-y-4">
                <h3 className="text-md font-medium">Office Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Office Location
                    </label>
                    <input 
                      type="text" 
                      value={profileData.officeLocation} 
                      disabled={!isEditing} 
                      className="w-full border rounded-md p-2" 
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Office Hours
                    </label>
                    <div className="flex items-center">
                      <input 
                        type="text" 
                        value={profileData.officeHours} 
                        disabled={!isEditing} 
                        className="w-full border rounded-md p-2" 
                      />
                      <button onClick={() => handlePrivacyToggle('officeHours')} className="ml-2">
                        {profileData.privacySettings.officeHours ? 
                          <EyeIcon className="text-green-600" size={20} /> : 
                          <EyeOffIcon className="text-gray-400" size={20} />
                        }
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bio
                </label>
                <textarea 
                  value={profileData.bio} 
                  disabled={!isEditing} 
                  rows={4}
                  className="w-full border rounded-md p-2"
                />
              </div>

              {/* Expertise */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Areas of Expertise
                </label>
                <div className="flex flex-wrap gap-2">
                  {profileData.expertise.map((skill, index) => (
                    <span 
                      key={index}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Social Links */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Social Links
                </label>
                <div className="space-y-2">
                  {profileData.socialLinks.map((link, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      {link.platform === 'LinkedIn' ? (
                        <LinkedinIcon className="text-blue-600" size={20} />
                      ) : (
                        <TwitterIcon className="text-blue-400" size={20} />
                      )}
                      <input 
                        type="url" 
                        value={link.url} 
                        disabled={!isEditing} 
                        className="flex-1 border rounded-md p-2" 
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              {isEditing && (
                <div className="flex justify-end">
                  <button 
                    onClick={handleSave}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2"
                  >
                    <SaveIcon size={20} />
                    <span>Save Changes</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile Picture and Quick Info */}
        <div className="space-y-6">
          {/* Profile Picture */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4">Profile Picture</h3>
            <div className="text-center">
              <div className="relative inline-block">
                <div className="w-32 h-32 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  {profileImage ? (
                    <img 
                      src={profileImage} 
                      alt="Profile" 
                      className="w-32 h-32 rounded-full object-cover"
                    />
                  ) : (
                    <UserIcon className="w-16 h-16 text-white" />
                  )}
                </div>
                {isEditing && (
                  <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700">
                    <CameraIcon size={16} />
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageUpload} 
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              <p className="text-sm text-gray-600">
                {isEditing ? 'Click camera icon to upload' : 'Profile picture'}
              </p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4">Admin Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Users</span>
                <span className="font-semibold">150+</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Active Rooms</span>
                <span className="font-semibold">25</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pending Requests</span>
                <span className="font-semibold">8</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">System Uptime</span>
                <span className="font-semibold text-green-600">99.9%</span>
              </div>
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4">Privacy Settings</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Show Email</span>
                <button 
                  onClick={() => handlePrivacyToggle('email')}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    profileData.privacySettings.email ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    profileData.privacySettings.email ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Show Phone</span>
                <button 
                  onClick={() => handlePrivacyToggle('phone')}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    profileData.privacySettings.phone ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    profileData.privacySettings.phone ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Show Office Hours</span>
                <button 
                  onClick={() => handlePrivacyToggle('officeHours')}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    profileData.privacySettings.officeHours ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    profileData.privacySettings.officeHours ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
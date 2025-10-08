import React, { useState, useEffect } from 'react';
import { 
  CalendarIcon, 
  PlusIcon, 
  TrashIcon, 
  PencilIcon,
  ClockIcon,
  MapPinIcon,
  BookOpenIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { 
  addDashboardEntry, 
  getDashboardEntriesByUsername, 
  deleteDashboardEntry,
  updateDashboardEntry 
} from '../services/dashboardService';
import { DashboardEntry } from '../types';

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const timeSlots = [
  '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', 
  '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM'
];

// Calendar View Component
const CalendarView: React.FC<{
  selectedWeek: Date;
  scheduleEntries: DashboardEntry[];
  onNavigateWeek: (direction: 'prev' | 'next') => void;
  onEditEntry: (entry: DashboardEntry) => void;
  onDeleteEntry: (id: number) => void;
}> = ({ selectedWeek, scheduleEntries, onNavigateWeek, onEditEntry, onDeleteEntry }) => {
  const getWeekDates = (date: Date) => {
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      weekDates.push(date);
    }
    return weekDates;
  };

  const getScheduleForTimeSlot = (dayIndex: number, timeSlot: string) => {
    // Get the day name for the current column
    const targetDay = weekdays[dayIndex];
    
    // Convert display time to 24-hour format for comparison
    const timeSlot24h = convertTo24Hour(timeSlot);
    const targetHour = parseInt(timeSlot24h.split(':')[0]);
    
    const matchingEntries = scheduleEntries.filter(entry => {
      // Match by day of week and time slot (allow for hour range)
      const entryHour = parseInt(entry.startTime.split(':')[0]);
      return entry.day === targetDay && entryHour === targetHour;
    });
    
    // Debug logging to see what's being matched
    if (matchingEntries.length > 1) {
      console.log('Multiple entries found for', targetDay, timeSlot, ':', matchingEntries);
    }
    
    // Return unique entries only (in case there are duplicates)
    const uniqueEntries = matchingEntries.filter((entry, index, self) => 
      index === self.findIndex(e => 
        e.day === entry.day && 
        e.startTime === entry.startTime && 
        e.endTime === entry.endTime && 
        e.subject === entry.subject &&
        e.room === entry.room
      )
    );
    
    return uniqueEntries;
  };

  const convertTo24Hour = (timeStr: string): string => {
    const [time, period] = timeStr.split(' ');
    const [hours, minutes] = time.split(':');
    let hour24 = parseInt(hours);
    
    if (period === 'PM' && hour24 !== 12) {
      hour24 += 12;
    } else if (period === 'AM' && hour24 === 12) {
      hour24 = 0;
    }
    
    return `${hour24.toString().padStart(2, '0')}:${minutes}`;
  };

  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const weekDates = getWeekDates(selectedWeek);
  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-8">
      {/* Calendar Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-800 flex items-center">
            <CalendarIcon className="w-6 h-6 mr-3 text-blue-600" />
            Weekly Calendar View
          </h3>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => onNavigateWeek('prev')}
              className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-lg font-semibold text-gray-700">
              {weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <button
              onClick={() => onNavigateWeek('next')}
              className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Header Row */}
          <thead>
            <tr className="bg-gray-50">
              <th className="w-24 p-4 text-left text-sm font-medium text-gray-600 border-r border-gray-200">
                Time
              </th>
              {weekDates.map((date, index) => (
                <th key={index} className="w-32 p-4 text-center text-sm font-medium text-gray-600 border-r border-gray-200 last:border-r-0">
                  <div className="font-semibold">{weekdays[index]}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          
          {/* Time Slots */}
          <tbody>
            {timeSlots.map((timeSlot) => (
              <tr key={timeSlot} className="border-b border-gray-200">
                <td className="p-4 text-sm font-medium text-gray-600 border-r border-gray-200 bg-gray-50">
                  {timeSlot}
                </td>
                {weekDates.map((_, dayIndex) => {
                  const entries = getScheduleForTimeSlot(dayIndex, timeSlot);
                  return (
                    <td key={dayIndex} className="p-2 border-r border-gray-200 last:border-r-0 h-20 align-top">
                      {entries.map((entry) => (
                        <div
                          key={entry.id}
                          className="bg-green-100 border border-green-300 rounded-lg p-2 mb-1 cursor-pointer hover:bg-green-200 transition-colors"
                          onClick={() => onEditEntry(entry)}
                        >
                          <div className="text-xs font-semibold text-green-800 truncate">
                            {entry.subject}
                          </div>
                          <div className="text-xs text-green-700">
                            {formatTime(entry.startTime)}-{formatTime(entry.endTime)}
                          </div>
                          <div className="text-xs text-green-600 truncate">
                            Room: {entry.room}
                          </div>
                        </div>
                      ))}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// List View Component
const ListView: React.FC<{
  scheduleEntries: DashboardEntry[];
  onEditEntry: (entry: DashboardEntry) => void;
  onDeleteEntry: (id: number) => void;
  onAddNew: () => void;
}> = ({ scheduleEntries, onEditEntry, onDeleteEntry, onAddNew }) => {
  const [selectedWeek, setSelectedWeek] = useState<Date>(new Date());
  const [viewType, setViewType] = useState<'all' | 'week'>('all');
  
  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Filter entries based on view type
  const filteredEntries = viewType === 'week' 
    ? scheduleEntries.filter(entry => {
        const entryDate = new Date(entry.date);
        const startOfWeek = new Date(selectedWeek);
        const day = startOfWeek.getDay();
        const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
        startOfWeek.setDate(diff);
        
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        
        return entryDate >= startOfWeek && entryDate <= endOfWeek;
      })
    : scheduleEntries;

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

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-8">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-800 flex items-center">
            <CalendarIcon className="w-6 h-6 mr-3 text-blue-600" />
            Schedule List View
          </h3>
          <button
            onClick={onAddNew}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Add New
          </button>
        </div>
        
        {/* Week Navigation Controls */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">View:</span>
              <button
                onClick={() => setViewType('all')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  viewType === 'all' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All Entries
              </button>
              <button
                onClick={() => setViewType('week')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  viewType === 'week' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Week View
              </button>
            </div>
          </div>
          
          {viewType === 'week' && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateWeek('prev')}
                className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <span className="text-sm font-medium text-gray-700 px-3">
                {getWeekRange().start} - {getWeekRange().end}
              </span>
              <button
                onClick={() => navigateWeek('next')}
                className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
      
      <div className="p-6">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12">
            <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h4 className="text-lg font-semibold text-gray-600 mb-2">No schedule entries found</h4>
            <p className="text-gray-500 mb-6">
              {viewType === 'week' ? 'No schedule entries found for this week.' : 'Start by adding your first recurring schedule entry.'}
            </p>
            <button
              onClick={onAddNew}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors"
            >
              Add First Schedule Entry
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEntries.map((entry) => (
              <div key={entry.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <h4 className="text-lg font-semibold text-gray-800">{entry.subject}</h4>
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-medium">
                        {entry.day}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <ClockIcon className="w-4 h-4 mr-2" />
                        {formatTime(entry.startTime)} - {formatTime(entry.endTime)}
                      </div>
                      <div className="flex items-center">
                        <MapPinIcon className="w-4 h-4 mr-2" />
                        {entry.room}
                      </div>
                      <div className="flex items-center">
                        <BookOpenIcon className="w-4 h-4 mr-2" />
                        {entry.date}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onEditEntry(entry)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                    >
                      <PencilIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteEntry(entry.id!)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ScheduleManager: React.FC = () => {
  const [scheduleEntries, setScheduleEntries] = useState<DashboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editingEntry, setEditingEntry] = useState<DashboardEntry | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [selectedWeek, setSelectedWeek] = useState(new Date());
  
  const [formData, setFormData] = useState({
    room: '',
    startTime: '',
    endTime: '',
    day: '',
    subject: '',
  });

  useEffect(() => {
    fetchScheduleEntries();
  }, []);

  // Calendar helper functions
  const getWeekDates = (date: Date) => {
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    startOfWeek.setDate(diff);
    
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      weekDates.push(date);
    }
    return weekDates;
  };

  const getScheduleForWeek = () => {
    // For recurring schedules, we don't filter by date but by day of week
    // Return all schedule entries as they represent recurring weekly schedules
    return scheduleEntries;
  };


  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedWeek);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setSelectedWeek(newDate);
  };

  const fetchScheduleEntries = async () => {
    setLoading(true);
    try {
      const username = localStorage.getItem('username');
      if (username) {
        const data = await getDashboardEntriesByUsername(username);
        setScheduleEntries(data);
      }
    } catch (err) {
      console.error('Error fetching schedule entries:', err);
      setError('Failed to load schedule entries.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    try {
      const username = localStorage.getItem('username');
      if (!username) {
        setError('User not logged in.');
        return;
      }

      // Set a default date for recurring schedules (next occurrence of the selected day)
      const today = new Date();
      const selectedDayIndex = weekdays.indexOf(formData.day);
      const currentDayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1; // Convert Sunday=0 to Sunday=6
      const daysUntilNext = (selectedDayIndex - currentDayIndex + 7) % 7;
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + (daysUntilNext === 0 ? 7 : daysUntilNext));
      const defaultDate = nextDate.toISOString().split('T')[0];

      if (editingEntry) {
        // Update existing entry
        await updateDashboardEntry(editingEntry.id!, { ...formData, date: defaultDate, users: { username } });
        setSuccess('Schedule entry updated successfully!');
        setEditingEntry(null);
      } else {
        // Add new entry
        await addDashboardEntry({ ...formData, date: defaultDate, users: { username } });
        setSuccess('Schedule entry added successfully!');
        setShowAddForm(false);
      }
      
      setFormData({ room: '', startTime: '', endTime: '', day: '', subject: '' });
      fetchScheduleEntries();
    } catch (err) {
      console.error("Failed to save schedule entry:", err);
      setError('Failed to save schedule entry. Please try again.');
    }
  };

  const handleEdit = (entry: DashboardEntry) => {
    setEditingEntry(entry);
    setFormData({
      room: entry.room,
      startTime: entry.startTime,
      endTime: entry.endTime,
      day: entry.day,
      subject: entry.subject,
    });
    setShowAddForm(true);
  };

  const handleDelete = async (id: number | undefined) => {
    if (id === undefined) {
      setError('Cannot delete entry: ID is missing.');
      return;
    }
    
    if (!window.confirm('Are you sure you want to delete this schedule entry?')) {
      return;
    }
    
    try {
      await deleteDashboardEntry(id);
      setSuccess('Schedule entry deleted successfully!');
      fetchScheduleEntries();
    } catch (err) {
      console.error("Failed to delete schedule entry:", err);
      setError('Failed to delete schedule entry. Please try again.');
    }
  };

  const handleCancel = () => {
    setEditingEntry(null);
    setShowAddForm(false);
    setFormData({ room: '', date: '', startTime: '', endTime: '', day: '', subject: '' });
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">Schedule Manager</h1>
          <p className="text-lg text-gray-600">Manage your recurring weekly class schedule and room assignments.</p>
          <p className="text-sm text-gray-500 mt-2">Schedules repeat every week on the selected day</p>
        </div>

        {/* View Toggle */}
        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-xl shadow-lg p-1 border border-gray-200">
            <button
              onClick={() => setViewMode('list')}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                viewMode === 'list'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <CalendarIcon className="w-4 h-4 inline mr-2" />
              List View
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                viewMode === 'calendar'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <CalendarIcon className="w-4 h-4 inline mr-2" />
              Calendar View
            </button>
          </div>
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

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">
                {editingEntry ? 'Edit Recurring Schedule' : 'Add New Recurring Schedule'}
              </h3>
              <button
                onClick={handleCancel}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <XMarkIcon className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            
            <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label htmlFor="room" className="block text-sm font-medium text-gray-700 mb-2">Room</label>
                <input
                  type="text"
                  id="room"
                  name="room"
                  value={formData.room}
                  onChange={handleFormChange}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="e.g., Room 101"
                />
              </div>
              
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleFormChange}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="e.g., Computer Science"
                />
              </div>
              
              <div>
                <label htmlFor="day" className="block text-sm font-medium text-gray-700 mb-2">Day of Week</label>
                <select
                  id="day"
                  name="day"
                  value={formData.day}
                  onChange={handleFormChange}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white"
                >
                  <option value="">Select Day</option>
                  {weekdays.map((day) => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
                <p className="text-sm text-gray-500 mt-1">This schedule will repeat every week on the selected day</p>
              </div>
              
              <div>
                <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                <input
                  type="time"
                  id="startTime"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleFormChange}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
              
              <div>
                <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                <input
                  type="time"
                  id="endTime"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleFormChange}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
              
              <div className="md:col-span-2 lg:col-span-3 flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  {editingEntry ? 'Update Entry' : 'Add Entry'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Add Button */}
        {!showAddForm && (
          <div className="text-center mb-8">
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center mx-auto"
            >
              <PlusIcon className="w-6 h-6 mr-2" />
              Add New Recurring Schedule
            </button>
          </div>
        )}

        {/* Main Content - List or Calendar View */}
        {viewMode === 'calendar' ? (
          <CalendarView 
            selectedWeek={selectedWeek}
            scheduleEntries={getScheduleForWeek()}
            onNavigateWeek={navigateWeek}
            onEditEntry={handleEdit}
            onDeleteEntry={handleDelete}
          />
        ) : (
          <ListView 
            scheduleEntries={scheduleEntries}
            onEditEntry={handleEdit}
            onDeleteEntry={handleDelete}
            onAddNew={() => setShowAddForm(true)}
          />
        )}


        {/* Summary Stats */}
        {scheduleEntries.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <CalendarIcon className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Classes</p>
                  <p className="text-2xl font-bold text-gray-900">{scheduleEntries.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <MapPinIcon className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Unique Rooms</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {new Set(scheduleEntries.map(entry => entry.room)).size}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <BookOpenIcon className="w-6 h-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Subjects</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {new Set(scheduleEntries.map(entry => entry.subject)).size}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScheduleManager;

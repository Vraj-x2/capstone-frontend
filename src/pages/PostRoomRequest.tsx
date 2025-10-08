import React, { useState, useEffect } from 'react';
import { createRoomRequest, deleteRoomRequest, getRoomRequestsByUsername, fetchRoomRequests, getActiveRoomRequests, getPastRoomRequests, checkScheduleConflict } from '../services/roomService';
import { RoomRequest } from '../types';
import { useNotificationTrigger } from '../hooks/useNotificationTrigger';
import { notifyNewRoomRequest } from '../services/locationNotificationService';

const RoomRequestForm: React.FC = () => {
    const { notifyRoomRequest } = useNotificationTrigger();
    
    const [formData, setFormData] = useState({
        date: '',
        startTime: '',
        endTime: '',
        description: '',
        location: '',
        capacity: '',
        resources: ''
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [userRoomRequests, setUserRoomRequests] = useState<RoomRequest[]>([]);
    const [activeUserRequests, setActiveUserRequests] = useState<RoomRequest[]>([]);
    const [pastUserRequests, setPastUserRequests] = useState<RoomRequest[]>([]);
    const [filterType, setFilterType] = useState<'all' | 'active' | 'past'>('all');

    // Fetch user's room requests and filter by active/past
    useEffect(() => {
        const username = localStorage.getItem('username');
        if (username) {
            const fetchUserRequests = async () => {
                try {
                    const userRequests = await getRoomRequestsByUsername(username);
                    setUserRoomRequests(userRequests);
                    
                    // Filter user's requests by active/past
                    const now = new Date();
                    const activeRequests = userRequests.filter(request => {
                        const requestDateTime = new Date(`${request.date}T${request.endTime}`);
                        return requestDateTime > now;
                    });
                    const pastRequests = userRequests.filter(request => {
                        const requestDateTime = new Date(`${request.date}T${request.endTime}`);
                        return requestDateTime <= now;
                    });
                    
                    setActiveUserRequests(activeRequests);
                    setPastUserRequests(pastRequests);
                } catch (err) {
                    console.error('Error fetching user room requests:', err);
                }
            };
            
            fetchUserRequests();
        }
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
    
        const username = localStorage.getItem('username');
        if (!username) {
            setError('User not logged in. Please log in first.');
            return;
        }

        // Check for schedule conflicts
        const conflictCheck = await checkScheduleConflict(username, formData.date, formData.startTime, formData.endTime);
        if (conflictCheck.hasConflict) {
            setError(conflictCheck.message || 'You have a schedule conflict at this time. Please choose a different time or day.');
            return;
        }

        const requestData = {
            ...formData,
            postedBy: username,
            capacity: parseInt(formData.capacity), // Convert string to number
        };
    
        try {
            await createRoomRequest(requestData);
            setSuccess('Room request submitted successfully!');
            
            // Trigger notifications for users with matching room locations
            const currentUserId = parseInt(localStorage.getItem('userId') || '0');
            await notifyNewRoomRequest(formData.description, formData.location, username, currentUserId);
            
            // Also notify admin
            const adminUserId = 1; // Admin user ID from bootstrap data
            await notifyRoomRequest(adminUserId, formData.description, username, formData.location);
    
            // Reset form data
            setFormData({ date: '', startTime: '', endTime: '', description: '', location: '', capacity: '', resources: '' });
    
                // Fetch updated user room requests after submitting
                const userRequests = await getRoomRequestsByUsername(username);
                setUserRoomRequests(userRequests);
                
                // Filter user's requests by active/past
                const now = new Date();
                const activeRequests = userRequests.filter(request => {
                    const requestDateTime = new Date(`${request.date}T${request.endTime}`);
                    return requestDateTime > now;
                });
                const pastRequests = userRequests.filter(request => {
                    const requestDateTime = new Date(`${request.date}T${request.endTime}`);
                    return requestDateTime <= now;
                });
                
                setActiveUserRequests(activeRequests);
                setPastUserRequests(pastRequests);
    
        } catch (err) {
            console.error('Error submitting room request:', err);
            setError('Failed to submit room request. Please try again.');
        }
    };
    
    

    const handleDelete = async (id: number) => {
        try {
            await deleteRoomRequest(id);
            // Update user-specific lists
            setUserRoomRequests(userRoomRequests.filter(request => request.id !== id));
            setActiveUserRequests(activeUserRequests.filter(request => request.id !== id));
            setPastUserRequests(pastUserRequests.filter(request => request.id !== id));
        } catch {
            setError('Failed to delete room request.');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="text-center mb-8">
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                            Room Request Portal
                        </h1>
                        <p className="text-gray-600 text-lg">Submit your room requirements and manage your requests</p>
                </div>

                {/* Alert Messages */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-red-800">{error}</p>
                        </div>
                    </div>
                )}

                {success && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-green-800">{success}</p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Side: Request Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                            <div className="flex items-center mb-6">
                                <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                </div>
                                <h2 className="ml-3 text-2xl font-bold text-gray-800">New Request</h2>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Date and Time Section */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                                        <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        Date & Time
                                    </h3>
                                    
                                    <div className="grid grid-cols-1 gap-4">
                    <div>
                                            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                        <input
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50"
                            required
                        />
                    </div>

                                        <div className="grid grid-cols-2 gap-4">
                    <div>
                                                <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                        <input
                            type="time"
                            name="startTime"
                            value={formData.startTime}
                            onChange={handleChange}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50"
                            required
                        />
                    </div>
                    <div>
                                                <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                        <input
                            type="time"
                            name="endTime"
                            value={formData.endTime}
                            onChange={handleChange}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50"
                            required
                        />
                    </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Location and Capacity Section */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                                        <svg className="w-5 h-5 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        Location & Capacity
                                    </h3>
                                    
                                    <div className="grid grid-cols-1 gap-4">
                    <div>
                                            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">Preferred Location</label>
                        <input
                            type="text"
                            name="location"
                                                placeholder="e.g., A Wing, Library, Lab Building"
                            value={formData.location}
                            onChange={handleChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50"
                            required
                        />
                    </div>

                    <div>
                                            <label htmlFor="capacity" className="block text-sm font-medium text-gray-700 mb-2">Required Capacity</label>
                        <input
                            type="number"
                            name="capacity"
                                                placeholder="Number of people"
                            value={formData.capacity}
                            onChange={handleChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50"
                            required
                                                min="1"
                        />
                    </div>
                                    </div>
                                </div>

                                {/* Resources Section */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                                        <svg className="w-5 h-5 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                        </svg>
                                        Resources Needed
                                    </h3>

                    <div>
                                        <label htmlFor="resources" className="block text-sm font-medium text-gray-700 mb-2">Required Resources</label>
                        <input
                            type="text"
                            name="resources"
                                            placeholder="e.g., Projector, Whiteboard, Computer Lab"
                            value={formData.resources}
                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50"
                        />
                    </div>
                                </div>

                                {/* Description Section */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                                        <svg className="w-5 h-5 mr-2 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        Additional Details
                                    </h3>

                    <div>
                                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                        <textarea
                            name="description"
                                            placeholder="Describe your room requirements, purpose, and any special needs..."
                            value={formData.description}
                            onChange={handleChange}
                                            rows={4}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 resize-none"
                            required
                                        />
                                    </div>
                    </div>

                                {/* Submit Button */}
                    <button
                        type="submit"
                                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                    >
                                    <span className="flex items-center justify-center">
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                        </svg>
                        Submit Request
                                    </span>
                    </button>
                </form>
                        </div>
                    </div>

                    {/* Right Side: Room Requests Display */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                        <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                                            <svg className="w-6 h-6 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                            </svg>
                                            Your Room Requests
                                        </h3>
                                        <span className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                                            {filterType === 'all' ? userRoomRequests.length : 
                                             filterType === 'active' ? activeUserRequests.length : 
                                             pastUserRequests.length} requests
                                        </span>
                                </div>
                                
                                {/* Filter Section */}
                                <div className="mt-4">
                                    <div className="flex items-center space-x-4">
                                        <span className="text-sm font-medium text-gray-700">Filter:</span>
                                        <div className="flex space-x-2">
                                                <button
                                                    onClick={() => setFilterType('all')}
                                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                                        filterType === 'all'
                                                            ? 'bg-blue-500 text-white shadow-md'
                                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                    }`}
                                                >
                                                    All ({userRoomRequests.length})
                                                </button>
                                                <button
                                                    onClick={() => setFilterType('active')}
                                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                                        filterType === 'active'
                                                            ? 'bg-green-500 text-white shadow-md'
                                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                    }`}
                                                >
                                                    Active ({activeUserRequests.length})
                                                </button>
                                                <button
                                                    onClick={() => setFilterType('past')}
                                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                                        filterType === 'past'
                                                            ? 'bg-orange-500 text-white shadow-md'
                                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                    }`}
                                                >
                                                    Past ({pastUserRequests.length})
                                                </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                                <div className="p-6 max-h-[800px] overflow-y-auto">
                                    {(filterType === 'all' ? userRoomRequests : 
                                      filterType === 'active' ? activeUserRequests : 
                                      pastUserRequests).length === 0 ? (
                                    <div className="text-center py-12">
                                        <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                        <h4 className="text-lg font-medium text-gray-500 mb-2">No room requests found</h4>
                                        <p className="text-gray-400">You haven't submitted any room requests yet!</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {(filterType === 'all' ? userRoomRequests : 
                                          filterType === 'active' ? activeUserRequests : 
                                          pastUserRequests).map((request) => (
                                            <div key={request.id} className="group bg-gradient-to-br from-white to-gray-50 rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 hover:border-blue-300">
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className="flex items-center">
                                                        <div className="p-2 bg-blue-100 rounded-lg">
                                                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                            </svg>
                                                        </div>
                                                        <div className="ml-3">
                                                            <h4 className="font-semibold text-gray-800">{request.date}</h4>
                                                            <p className="text-sm text-gray-500">{request.startTime} - {request.endTime}</p>
                                                        </div>
                                                    </div>
                                                    {request.postedBy === localStorage.getItem('username') && request.id && (
                                                        <button
                                                            onClick={() => handleDelete(request.id!)}
                                                            className="opacity-0 group-hover:opacity-100 bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-all duration-200 transform hover:scale-105"
                                                            title="Delete this request"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="space-y-3">
                                                    <div className="flex items-center text-sm text-gray-600">
                                                        <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        </svg>
                                                        <span className="font-medium">{request.location}</span>
                                                    </div>

                                                    <div className="flex items-center text-sm text-gray-600">
                                                        <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                        </svg>
                                                        <span>Capacity: <span className="font-medium">{request.capacity} people</span></span>
                                                    </div>

                                                    {request.resources && (
                                                        <div className="flex items-start text-sm text-gray-600">
                                                            <svg className="w-4 h-4 mr-2 text-orange-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                                            </svg>
                                                            <span>Resources: <span className="font-medium">{request.resources}</span></span>
                                                        </div>
                                                    )}

                                                    <div className="pt-2 border-t border-gray-100">
                                                        <p className="text-sm text-gray-700 line-clamp-2">{request.description}</p>
                                                    </div>

                                                    <div className="flex items-center justify-end pt-2">
                                                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                                            Request #{request.id}
                                                        </span>
                                                    </div>
                                                </div>
                                </div>
                            ))}
                        </div>
                    )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoomRequestForm;
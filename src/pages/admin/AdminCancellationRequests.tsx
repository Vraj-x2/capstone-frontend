import React, { useEffect, useState } from 'react';
import { Booking } from '../../types';
import { 
  CheckIcon, 
  XIcon, 
  ClockIcon, 
  DollarSignIcon,
  UserIcon,
  CalendarIcon,
  MapPinIcon
} from 'lucide-react';

const AdminCancellationRequests: React.FC = () => {
  const [pendingRequests, setPendingRequests] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState<{ [key: number]: boolean }>({});
  const [declineReason, setDeclineReason] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/locker/cancellation-requests');
      if (response.ok) {
        const data = await response.json();
        setPendingRequests(data);
      } else {
        setError('Failed to fetch cancellation requests');
      }
    } catch (error) {
      setError('Failed to fetch cancellation requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveCancellation = async (bookingId: number) => {
    try {
      setActionLoading(prev => ({ ...prev, [bookingId]: true }));
      
      const adminUsername = localStorage.getItem('username') || 'admin';
      const response = await fetch(`/api/admin/locker/cancellation-requests/${bookingId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `processedBy=${encodeURIComponent(adminUsername)}`,
      });

      if (response.ok) {
        const result = await response.json();
        setError('');
        // Remove the approved request from the list
        setPendingRequests(prev => prev.filter(req => req.id !== bookingId));
        alert(`Cancellation approved! Refund amount: $${result.refundAmount}`);
      } else {
        setError('Failed to approve cancellation');
      }
    } catch (error) {
      setError('Failed to approve cancellation');
    } finally {
      setActionLoading(prev => ({ ...prev, [bookingId]: false }));
    }
  };

  const handleDeclineCancellation = async (bookingId: number) => {
    try {
      setActionLoading(prev => ({ ...prev, [bookingId]: true }));
      
      const adminUsername = localStorage.getItem('username') || 'admin';
      const reason = declineReason[bookingId] || '';
      
      const response = await fetch(`/api/admin/locker/cancellation-requests/${bookingId}/decline`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `processedBy=${encodeURIComponent(adminUsername)}&reason=${encodeURIComponent(reason)}`,
      });

      if (response.ok) {
        setError('');
        // Remove the declined request from the list
        setPendingRequests(prev => prev.filter(req => req.id !== bookingId));
        alert('Cancellation request declined');
      } else {
        setError('Failed to decline cancellation');
      }
    } catch (error) {
      setError('Failed to decline cancellation');
    } finally {
      setActionLoading(prev => ({ ...prev, [bookingId]: false }));
      setDeclineReason(prev => ({ ...prev, [bookingId]: '' }));
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="px-6 py-6 min-h-screen bg-gradient-to-b from-blue-50/60 to-white">
      <div className="flex items-center gap-3 mb-6">
        <ClockIcon className="w-8 h-8 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-800">
          Cancellation Requests
        </h1>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>
      )}

      <div className="bg-white p-6 rounded-xl shadow border">
        {loading ? (
          <p>Loading cancellation requests...</p>
        ) : pendingRequests.length === 0 ? (
          <div className="text-center py-8">
            <ClockIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No pending cancellation requests</p>
          </div>
        ) : (
          <div className="space-y-6">
            {pendingRequests.map((request) => (
              <div key={request.id} className="border border-gray-200 rounded-lg p-6 bg-gray-50">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Booking Details */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <MapPinIcon size={16} />
                      Booking Details
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Locker:</span>
                        <span className="font-medium">{request.locker.lockerNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Location:</span>
                        <span className="font-medium">
                          {request.locker.location.building}, {request.locker.location.floor}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Period:</span>
                        <span className="font-medium">
                          {formatDate(request.startDate)} - {formatDate(request.endDate)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Amount:</span>
                        <span className="font-medium text-green-600">
                          {formatCurrency(request.totalAmount)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* User & Cancellation Details */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <UserIcon size={16} />
                      User & Cancellation Details
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">User:</span>
                        <span className="font-medium">{request.userName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Email:</span>
                        <span className="font-medium">{request.userEmail}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Request Date:</span>
                        <span className="font-medium">
                          {request.cancellationRequestDate ? 
                            formatDate(request.cancellationRequestDate) : 'N/A'}
                        </span>
                      </div>
                    </div>
                    
                    {request.cancellationReason && (
                      <div className="mt-3">
                        <span className="text-gray-600 text-sm block mb-1">Cancellation Reason:</span>
                        <div className="bg-white p-3 rounded border text-sm">
                          {request.cancellationReason}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  {/* Approve Button */}
                  <button
                    onClick={() => handleApproveCancellation(request.id)}
                    disabled={actionLoading[request.id]}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-white font-medium ${
                      actionLoading[request.id]
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700'
                    }`}
                  >
                    {actionLoading[request.id] ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <CheckIcon size={16} />
                    )}
                    Approve & Process Refund
                  </button>

                  {/* Decline Section */}
                  <div className="flex-1">
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="Reason for decline (optional)"
                        value={declineReason[request.id] || ''}
                        onChange={(e) => setDeclineReason(prev => ({ 
                          ...prev, 
                          [request.id]: e.target.value 
                        }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      />
                      <button
                        onClick={() => handleDeclineCancellation(request.id)}
                        disabled={actionLoading[request.id]}
                        className={`px-4 py-2 rounded-lg text-white font-medium ${
                          actionLoading[request.id]
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-red-600 hover:bg-red-700'
                        }`}
                      >
                        <XIcon size={16} />
                      </button>
                    </div>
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

export default AdminCancellationRequests;

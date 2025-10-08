// src/pages/MyLockers.tsx
import React, { useEffect, useState } from "react";
import { getUserBookings, extendBooking } from "../services/lockerService";
import { 
  downloadContract, 
  downloadReceipt, 
  generateContract, 
  generateReceipt,
  formatContractFileName,
  formatReceiptFileName,
  generateAndDownloadContract,
  generateAndDownloadReceipt
} from "../services/contractService";
import { Booking } from "../types";
import {
  PlusCircleIcon,
  XIcon,
  FileTextIcon,
  FileSignatureIcon,
  DownloadIcon,
  EyeIcon,
} from "lucide-react";

const MyLockers: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [extendId, setExtendId] = useState<number | null>(null);
  const [months, setMonths] = useState<number>(4);
  const [actionLoading, setActionLoading] = useState(false);
  const [downloading, setDownloading] = useState<{ [key: string]: boolean }>({});
  
  // Cancellation request state
  const [cancellationModal, setCancellationModal] = useState<{ bookingId: number; show: boolean }>({ bookingId: 0, show: false });
  const [cancellationReason, setCancellationReason] = useState("");

  const userEmail = localStorage.getItem("userEmail") || "";

  // ✅ Load bookings on mount
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const data = await getUserBookings(userEmail);
        setBookings(data);
      } catch {
        setError("Failed to load bookings");
      } finally {
        setLoading(false);
      }
    };
    if (userEmail) {
      fetchBookings();
    } else {
      setError("No user email found in session");
      setLoading(false);
    }
  }, [userEmail]);

  // ✅ Cancel booking
  const handleCancel = async (id: number) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      setActionLoading(true);
      await cancelBooking(id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
    } catch {
      setError("Failed to cancel booking");
    } finally {
      setActionLoading(false);
    }
  };

  // ✅ Extend booking
  const handleExtend = async () => {
    if (!extendId) return;
    try {
      setActionLoading(true);
      const updated = await extendBooking(extendId, months);
      setBookings((prev) =>
        prev.map((b) => (b.id === updated.id ? updated : b))
      );
      setExtendId(null);
      setMonths(3);
    } catch {
      setError("Failed to extend booking");
    } finally {
      setActionLoading(false);
    }
  };

  // ✅ Download contract
  const handleDownloadContract = async (booking: Booking) => {
    const downloadKey = `contract_${booking.id}`;
    try {
      setDownloading(prev => ({ ...prev, [downloadKey]: true }));
      
      // Use the new backend function to generate and download contract directly
      const fileName = formatContractFileName(booking.id, booking.userName);
      await generateAndDownloadContract(booking.id, fileName);
      
    } catch (error) {
      console.error('Error downloading contract:', error);
      setError("Failed to download contract");
    } finally {
      setDownloading(prev => ({ ...prev, [downloadKey]: false }));
    }
  };

  // ✅ Download receipt
  const handleDownloadReceipt = async (booking: Booking) => {
    const downloadKey = `receipt_${booking.id}`;
    try {
      setDownloading(prev => ({ ...prev, [downloadKey]: true }));
      
      // Use the new backend function to generate and download receipt directly
      const fileName = formatReceiptFileName(booking.id, booking.userName);
      await generateAndDownloadReceipt(booking.id, fileName);
      
    } catch (error) {
      console.error('Error downloading receipt:', error);
      setError("Failed to download receipt");
    } finally {
      setDownloading(prev => ({ ...prev, [downloadKey]: false }));
    }
  };

  // ✅ Request cancellation
  const handleRequestCancellation = async (bookingId: number) => {
    if (!cancellationReason.trim()) {
      setError("Please provide a reason for cancellation");
      return;
    }

    try {
      setActionLoading(true);
      const response = await fetch(`/api/bookings/${bookingId}/request-cancellation`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason: cancellationReason }),
      });

      if (response.ok) {
        // Refresh bookings to show updated status
        const data = await getUserBookings(userEmail);
        setBookings(data);
        setCancellationModal({ bookingId: 0, show: false });
        setCancellationReason("");
        setError("");
      } else {
        setError("Failed to submit cancellation request");
      }
    } catch (error) {
      setError("Failed to submit cancellation request");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="px-6 py-6 min-h-screen bg-gradient-to-b from-blue-50/60 to-white">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        My Locker Bookings
      </h1>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>
      )}

      <div className="bg-white p-6 rounded-xl shadow border">
        {loading ? (
          <p>Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p>No bookings found.</p>
        ) : (
          <table className="min-w-full border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-2 px-4 border">Locker</th>
                <th className="py-2 px-4 border">Building</th>
                <th className="py-2 px-4 border">Floor</th>
                <th className="py-2 px-4 border">Start</th>
                <th className="py-2 px-4 border">End</th>
                <th className="py-2 px-4 border">Status</th>
                <th className="py-2 px-4 border">Receipt</th>
                <th className="py-2 px-4 border">Contract</th>
                <th className="py-2 px-4 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="text-center">
                  <td className="py-2 px-4 border">{b.locker.lockerNumber}</td>
                  <td className="py-2 px-4 border">
                    {b.locker.location.building}
                  </td>
                  <td className="py-2 px-4 border">
                    {b.locker.location.floor}
                  </td>
                  <td className="py-2 px-4 border">
                    {new Date(b.startDate).toLocaleDateString()}
                  </td>
                  <td className="py-2 px-4 border">
                    {new Date(b.endDate).toLocaleDateString()}
                  </td>
                  <td className="py-2 px-4 border">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      b.status === 'PAID' ? 'bg-green-100 text-green-800' :
                      b.status === 'PENDING_CANCELLATION' ? 'bg-yellow-100 text-yellow-800' :
                      b.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                      b.status === 'DECLINED_CANCELLATION' ? 'bg-orange-100 text-orange-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {b.status === 'PENDING_CANCELLATION' ? 'Pending Cancellation' :
                       b.status === 'DECLINED_CANCELLATION' ? 'Cancellation Declined' :
                       b.status}
                    </span>
                  </td>

                  {/* ✅ Receipt link */}
                  <td className="py-2 px-4 border">
                    <div className="flex items-center gap-2 justify-center">
                      {b.receiptUrl ? (
                        <>
                          <a
                            href={b.receiptUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                          >
                            <EyeIcon size={16} /> View
                          </a>
                          <button
                            onClick={() => handleDownloadReceipt(b)}
                            disabled={downloading[`receipt_${b.id}`]}
                            className="text-green-600 hover:text-green-800 flex items-center gap-1 disabled:opacity-50"
                          >
                            {downloading[`receipt_${b.id}`] ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600"></div>
                            ) : (
                              <DownloadIcon size={16} />
                            )}
                            Download
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleDownloadReceipt(b)}
                          disabled={downloading[`receipt_${b.id}`]}
                          className="text-blue-600 hover:text-blue-800 flex items-center gap-1 disabled:opacity-50"
                        >
                          {downloading[`receipt_${b.id}`] ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                          ) : (
                            <FileTextIcon size={16} />
                          )}
                          Generate & Download
                        </button>
                      )}
                    </div>
                  </td>

                  {/* ✅ Contract link */}
                  <td className="py-2 px-4 border">
                    <div className="flex items-center gap-2 justify-center">
                      {b.contractUrl ? (
                        <>
                          <a
                            href={b.contractUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-green-600 hover:text-green-800 flex items-center gap-1"
                          >
                            <EyeIcon size={16} /> View
                          </a>
                          <button
                            onClick={() => handleDownloadContract(b)}
                            disabled={downloading[`contract_${b.id}`]}
                            className="text-green-600 hover:text-green-800 flex items-center gap-1 disabled:opacity-50"
                          >
                            {downloading[`contract_${b.id}`] ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600"></div>
                            ) : (
                              <DownloadIcon size={16} />
                            )}
                            Download
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleDownloadContract(b)}
                          disabled={downloading[`contract_${b.id}`]}
                          className="text-green-600 hover:text-green-800 flex items-center gap-1 disabled:opacity-50"
                        >
                          {downloading[`contract_${b.id}`] ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600"></div>
                          ) : (
                            <FileSignatureIcon size={16} />
                          )}
                          Generate & Download
                        </button>
                      )}
                    </div>
                  </td>

                  <td className="py-2 px-4 border flex gap-2 justify-center">
                    {b.status === "PAID" && (
                      <>
                        <button
                          onClick={() => setExtendId(b.id)}
                          disabled={actionLoading}
                          className={`flex items-center gap-1 ${
                            actionLoading
                              ? "text-gray-400 cursor-not-allowed"
                              : "text-blue-600 hover:text-blue-800"
                          }`}
                        >
                          <PlusCircleIcon size={16} /> Extend
                        </button>
                        <button
                          onClick={() => setCancellationModal({ bookingId: b.id, show: true })}
                          disabled={actionLoading}
                          className={`flex items-center gap-1 ${
                            actionLoading
                              ? "text-gray-400 cursor-not-allowed"
                              : "text-red-600 hover:text-red-800"
                          }`}
                        >
                          <XIcon size={16} /> Request Cancel
                        </button>
                      </>
                    )}
                    {b.status === "PENDING_CANCELLATION" && (
                      <span className="text-yellow-600 text-sm">Awaiting Admin Approval</span>
                    )}
                    {b.status === "DECLINED_CANCELLATION" && (
                      <span className="text-orange-600 text-sm">Cancellation Declined</span>
                    )}
                    {b.status === "CANCELLED" && b.refundAmount && (
                      <span className="text-green-600 text-sm">
                        Refunded: ${b.refundAmount}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ✅ Extend Modal */}
      {extendId && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-xl w-96 shadow-lg">
            <h2 className="text-lg font-bold mb-4">Extend Booking</h2>
            <select
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="w-full border p-2 rounded mb-4"
            >
              <option value={3}>3 months</option>
              <option value={6}>6 months</option>
              <option value={12}>12 months</option>
            </select>
            <div className="flex justify-between">
              <button
                onClick={() => setExtendId(null)}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleExtend}
                disabled={actionLoading}
                className={`px-4 py-2 rounded text-white ${
                  actionLoading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Cancellation Request Modal */}
      {cancellationModal.show && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-xl w-96 shadow-lg">
            <h2 className="text-lg font-bold mb-4">Request Cancellation</h2>
            <p className="text-sm text-gray-600 mb-4">
              Please provide a reason for cancellation. Your request will be reviewed by an administrator.
            </p>
            <textarea
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              placeholder="Enter reason for cancellation..."
              className="w-full border p-2 rounded mb-4 h-24 resize-none"
            />
            <div className="flex justify-between">
              <button
                onClick={() => {
                  setCancellationModal({ bookingId: 0, show: false });
                  setCancellationReason("");
                }}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRequestCancellation(cancellationModal.bookingId)}
                disabled={actionLoading || !cancellationReason.trim()}
                className={`px-4 py-2 rounded text-white ${
                  actionLoading || !cancellationReason.trim()
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyLockers;

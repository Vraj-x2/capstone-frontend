// src/pages/FacultyLockers.tsx
import React, { useEffect, useState } from "react";
import { getAvailableLockers, toggleLockerStatus } from "../services/lockerService";
import { startCheckout, processMockPayment, formatCurrency, calculateTax, calculateTotal } from "../services/paymentService";
import { Locker, CheckoutRequest } from "../types";
import { CheckIcon, CreditCardIcon, XIcon, CalendarIcon, DollarSignIcon } from "lucide-react";

const FacultyLockers: React.FC = () => {
  const [lockers, setLockers] = useState<Locker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Booking modal state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedLocker, setSelectedLocker] = useState<Locker | null>(null);
  const [duration, setDuration] = useState(4);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'details' | 'payment' | 'success'>('details');
  const [currentBookingId, setCurrentBookingId] = useState<number | null>(null);

  // ✅ use email + name instead of numeric userId
  const userEmail = localStorage.getItem("userEmail") || "";
  const userName = localStorage.getItem("username") || "";

  useEffect(() => {
    const fetchLockers = async () => {
      try {
        const data = await getAvailableLockers();
        setLockers(data);
      } catch {
        setError("Failed to load lockers");
      } finally {
        setLoading(false);
      }
    };
    fetchLockers();
  }, []);

  const handleBook = (locker: Locker) => {
    setSelectedLocker(locker);
    setShowBookingModal(true);
    setPaymentStep('details');
  };

  const handleStartCheckout = async () => {
    if (!selectedLocker) return;

    // Ensure user details are present
    if (!userEmail || !userName) {
      setError("User email or username is missing. Please log in again.");
      console.error("User email or username missing:", { userEmail, userName });
      return;
    }
    
    try {
      setProcessingPayment(true);
      
      // Map duration to DurationOption enum
      const getDurationOption = (months: number): string => {
        switch (months) {
          case 4: return 'QUARTERLY';
          case 8: return 'TWO_QUARTERS';
          case 12: return 'YEARLY';
          default: return 'QUARTERLY'; // Default to 4 months
        }
      };

      // Create checkout request with correct format
      const checkoutData: CheckoutRequest = {
        lockerId: selectedLocker.id,
        userEmail: userEmail,
        userName: userName,
        duration: getDurationOption(duration),
        startDate: new Date().toISOString().split('T')[0] // Today's date in YYYY-MM-DD format
      };
      
      console.log('Sending checkout request:', checkoutData);
      
      const checkoutSummary = await startCheckout(checkoutData);
      console.log('Checkout started:', checkoutSummary);
      
      // Store the booking ID for payment processing
      setCurrentBookingId(checkoutSummary.bookingId);
      
      // Move to payment step
      setPaymentStep('payment');
    } catch (err: any) {
      console.error('Checkout failed:', err);
      setError(`Failed to start checkout: ${err.response?.data?.message || err.message}`);
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleMockPayment = async () => {
    if (!selectedLocker || !currentBookingId) {
      setError("Missing booking information. Please try again.");
      return;
    }
    
    try {
      setProcessingPayment(true);
      
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Process mock payment with the correct booking ID
      const paymentResult = await processMockPayment(currentBookingId);
      console.log('Payment successful:', paymentResult);
      
      // Mark the locker as offline (booked) - this removes it from available list
      try {
        await toggleLockerStatus(selectedLocker.id, true, false); // active=true, online=false
        console.log('Locker marked as offline successfully - removed from available list');
      } catch (err) {
        console.error('Failed to mark locker as offline:', err);
        // Continue with the flow even if this fails
      }
      
      // Move to success step
      setPaymentStep('success');
      
      // Remove the booked locker from the list immediately
      setLockers(prev => prev.filter(locker => locker.id !== selectedLocker.id));
      
      // Also refresh the full list to ensure consistency
      setTimeout(async () => {
        try {
          const data = await getAvailableLockers();
          setLockers(data);
        } catch (err) {
          console.error('Failed to refresh lockers:', err);
        }
      }, 1000);
      
    } catch (err: any) {
      console.error('Payment failed:', err);
      setError(`Payment failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setProcessingPayment(false);
    }
  };

  const closeModal = () => {
    setShowBookingModal(false);
    setSelectedLocker(null);
    setDuration(4);
    setPaymentStep('details');
    setProcessingPayment(false);
    setCurrentBookingId(null);
    setError("");
  };

  // Calculate pricing based on quarters (base price is quarterly price)
  const calculatePricing = () => {
    if (!selectedLocker) return { subtotal: 0, tax: 0, fees: 5, total: 5 };
    
    // Calculate quarters based on duration
    const quarters = duration / 4;
    const subtotal = (selectedLocker.basePrice || 0) * quarters;
    const tax = calculateTax(subtotal);
    const fees = 5; // Processing fee
    const total = calculateTotal(subtotal, tax, fees);
    
    return { subtotal, tax, fees, total };
  };

  return (
    <div className="px-6 py-6 min-h-screen bg-gradient-to-b from-blue-50/60 to-white">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Browse Lockers</h1>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>
      )}

      <div className="bg-white p-6 rounded-xl shadow border">
        {loading ? (
          <p>Loading lockers...</p>
        ) : lockers.length === 0 ? (
          <p>No lockers available.</p>
        ) : (
          <table className="min-w-full border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-2 px-4 border">Number</th>
                <th className="py-2 px-4 border">Building</th>
                <th className="py-2 px-4 border">Floor</th>
                <th className="py-2 px-4 border">Status</th>
                <th className="py-2 px-4 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {lockers.map((l) => (
                <tr key={l.id} className="text-center">
                  <td className="py-2 px-4 border">{l.lockerNumber}</td>
                  <td className="py-2 px-4 border">{l.location.building}</td>
                  <td className="py-2 px-4 border">{l.location.floor}</td>
                  <td className="py-2 px-4 border">
                    {l.active ? "✅ Active" : "❌ Inactive"}
                  </td>
                  <td className="py-2 px-4 border">
                    {l.active && l.online && (
                      <button
                        onClick={() => handleBook(l)}
                        className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <CheckIcon size={16} /> Book
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedLocker && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Book Locker</h2>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon size={20} />
              </button>
            </div>

            {/* Locker Details */}
            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <h3 className="font-semibold text-gray-800">Selected Locker</h3>
              <p className="text-sm text-gray-600">
                {selectedLocker.lockerNumber} - {selectedLocker.location.building}, {selectedLocker.location.floor}
              </p>
              <p className="text-sm text-gray-600">
                {duration === 4 ? 'Quarterly Price' : 
                 duration === 8 ? 'Two Quarters Price' : 
                 duration === 12 ? 'Yearly Price' : 'Base Price'}: {formatCurrency((selectedLocker.basePrice || 0) * (duration / 4))}
              </p>
            </div>

            {paymentStep === 'details' && (
              <>
                {/* Duration Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <CalendarIcon size={16} className="inline mr-1" />
                    Rental Duration
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(parseInt(e.target.value))}
                    className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={4}>4 Months (Quarterly)</option>
                    <option value={8}>8 Months (Two Quarters)</option>
                    <option value={12}>12 Months (Yearly)</option>
                  </select>
                </div>

                {/* Pricing Breakdown */}
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <h4 className="font-semibold text-gray-800 mb-2">
                    <DollarSignIcon size={16} className="inline mr-1" />
                    Pricing Breakdown
                  </h4>
                  {(() => {
                    const { subtotal, tax, fees, total } = calculatePricing();
                    return (
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Subtotal ({duration / 4} quarter{duration / 4 !== 1 ? 's' : ''}):</span>
                          <span>{formatCurrency(subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tax (13%):</span>
                          <span>{formatCurrency(tax)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Processing Fee:</span>
                          <span>{formatCurrency(fees)}</span>
                        </div>
                        <div className="flex justify-between font-semibold border-t pt-1">
                          <span>Total:</span>
                          <span>{formatCurrency(total)}</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={closeModal}
                    className="flex-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleStartCheckout}
                    disabled={processingPayment}
                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded disabled:opacity-50"
                  >
                    {processingPayment ? "Processing..." : "Proceed to Payment"}
                  </button>
                </div>
              </>
            )}

            {paymentStep === 'payment' && (
              <>
                {/* Mock Payment Form */}
                <div className="mb-4">
                  <h3 className="font-semibold text-gray-800 mb-3">
                    <CreditCardIcon size={16} className="inline mr-1" />
                    Payment Information
                  </h3>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500"
                        disabled
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500"
                          disabled
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          CVV
                        </label>
                        <input
                          type="text"
                          placeholder="123"
                          className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500"
                          disabled
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-sm text-yellow-800">
                      <strong>Demo Mode:</strong> This is a mockup payment form. Click "Process Payment" to simulate a successful transaction.
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setPaymentStep('details')}
                    className="flex-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleMockPayment}
                    disabled={processingPayment}
                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded disabled:opacity-50"
                  >
                    {processingPayment ? "Processing Payment..." : "Process Payment"}
                  </button>
                </div>
              </>
            )}

            {paymentStep === 'success' && (
              <>
                {/* Success Message */}
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckIcon size={32} className="text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    Payment Successful!
                  </h3>
                  <p className="text-gray-600 mb-2">
                    Your locker has been booked successfully for {duration === 4 ? '4 months (quarterly)' : 
                                                                   duration === 8 ? '8 months (two quarters)' : 
                                                                   duration === 12 ? '12 months (yearly)' : `${duration} months`}.
                  </p>
                  <p className="text-gray-600">
                    You will receive a confirmation email shortly.
                  </p>
                </div>

                {/* Action Button */}
                <button
                  onClick={closeModal}
                  className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
                >
                  Close
                </button>
              </>
            )}

            {/* Error Display */}
            {error && (
              <div className="mt-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
                {error}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyLockers;

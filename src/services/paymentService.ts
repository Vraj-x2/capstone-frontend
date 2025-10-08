// src/services/paymentService.ts
import { api } from "./http";
import { CheckoutRequest, CheckoutSummary } from "../types";

// ==================== CHECKOUT SERVICES ====================
export const startCheckout = async (checkoutData: CheckoutRequest): Promise<CheckoutSummary> => {
  const response = await api.post("/checkout/start", checkoutData);
  return response.data;
};

// ==================== PAYMENT SERVICES ====================
export const mockPaymentSucceed = async (bookingId: number): Promise<{
  status: string;
  bookingId: number;
  contract: string;
  receipt: string;
  message: string;
}> => {
  const response = await api.post("/payments/mock/succeed", null, {
    params: { bookingId }
  });
  return response.data;
};

export const processMockPayment = async (bookingId: number): Promise<{
  status: string;
  bookingId: number;
  receiptUrl: string;
  contractUrl: string;
  message: string;
}> => {
  const response = await api.post(`/checkout/mock-payment/${bookingId}`);
  return response.data;
};

// ==================== HELPER FUNCTIONS ====================
export const formatCurrency = (amount: number, currency: string = 'CAD'): string => {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

export const calculateTax = (subtotal: number, taxRate: number = 0.13): number => {
  return subtotal * taxRate;
};

export const calculateTotal = (subtotal: number, tax: number, fees: number = 5): number => {
  return subtotal + tax + fees;
};

export const formatPaymentStatus = (status: string): {
  status: 'success' | 'pending' | 'failed' | 'cancelled';
  message: string;
  color: string;
} => {
  switch (status.toLowerCase()) {
    case 'paid':
      return { status: 'success', message: 'Payment Successful', color: 'green' };
    case 'pending':
      return { status: 'pending', message: 'Payment Pending', color: 'yellow' };
    case 'cancelled':
      return { status: 'cancelled', message: 'Payment Cancelled', color: 'red' };
    default:
      return { status: 'failed', message: 'Payment Failed', color: 'red' };
  }
};

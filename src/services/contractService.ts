// src/services/contractService.ts
import { api } from "./http";
import { 
  generateMockContractPDF, 
  generateMockReceiptPDF, 
  downloadBlob,
  mockGenerateContract,
  mockGenerateReceipt,
  MockContractData,
  MockReceiptData
} from "./mockDocumentService";

// ==================== CONTRACT SERVICES ====================

export interface ContractData {
  bookingId: number;
  userEmail: string;
  userName: string;
  lockerNumber: string;
  location: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  terms: string[];
}

export interface ReceiptData {
  bookingId: number;
  userEmail: string;
  userName: string;
  lockerNumber: string;
  location: string;
  startDate: string;
  endDate: string;
  subtotal: number;
  tax: number;
  totalAmount: number;
  paymentDate: string;
  paymentMethod: string;
}

// Generate contract for a booking
export const generateContract = async (bookingId: number): Promise<{
  contractUrl: string;
  contractId: string;
}> => {
  try {
    const response = await api.post(`/contracts/generate/${bookingId}`);
    return response.data;
  } catch (error) {
    console.warn('Backend contract generation failed, using mock service:', error);
    return await mockGenerateContract(bookingId);
  }
};

// Generate receipt for a booking
export const generateReceipt = async (bookingId: number): Promise<{
  receiptUrl: string;
  receiptId: string;
}> => {
  try {
    const response = await api.post(`/receipts/generate/${bookingId}`);
    return response.data;
  } catch (error) {
    console.warn('Backend receipt generation failed, using mock service:', error);
    return await mockGenerateReceipt(bookingId);
  }
};

// Download contract file
export const downloadContract = async (contractUrl: string, fileName?: string, bookingData?: MockContractData): Promise<void> => {
  try {
    // Handle mock URLs
    if (contractUrl.startsWith('mock://')) {
      if (!bookingData) {
        throw new Error('Booking data required for mock contract generation');
      }
      const mockBlob = generateMockContractPDF(bookingData);
      const defaultFileName = `contract_${bookingData.bookingId}_${bookingData.userName.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
      downloadBlob(mockBlob, fileName || defaultFileName);
      return;
    }

    // Try backend download first
    try {
      const response = await api.get(contractUrl, { responseType: 'blob' });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName || `contract_${Date.now()}.txt`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (backendError) {
      console.warn('Backend contract download failed, using mock fallback:', backendError);
      // Fallback to mock service
      if (bookingData) {
        const mockBlob = generateMockContractPDF(bookingData);
        const defaultFileName = `contract_${bookingData.bookingId}_${bookingData.userName.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
        downloadBlob(mockBlob, fileName || defaultFileName);
      } else {
        throw new Error('No booking data available for fallback');
      }
    }
    
  } catch (error) {
    console.error('Error downloading contract:', error);
    throw new Error('Failed to download contract');
  }
};

// Download receipt file
export const downloadReceipt = async (receiptUrl: string, fileName?: string, bookingData?: MockReceiptData): Promise<void> => {
  try {
    // Handle mock URLs
    if (receiptUrl.startsWith('mock://')) {
      if (!bookingData) {
        throw new Error('Booking data required for mock receipt generation');
      }
      const mockBlob = generateMockReceiptPDF(bookingData);
      const defaultFileName = `receipt_${bookingData.bookingId}_${bookingData.userName.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
      downloadBlob(mockBlob, fileName || defaultFileName);
      return;
    }

    // Try backend download first
    try {
      const response = await api.get(receiptUrl, { responseType: 'blob' });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName || `receipt_${Date.now()}.txt`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (backendError) {
      console.warn('Backend receipt download failed, using mock fallback:', backendError);
      // Fallback to mock service
      if (bookingData) {
        const mockBlob = generateMockReceiptPDF(bookingData);
        const defaultFileName = `receipt_${bookingData.bookingId}_${bookingData.userName.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
        downloadBlob(mockBlob, fileName || defaultFileName);
      } else {
        throw new Error('No booking data available for fallback');
      }
    }
    
  } catch (error) {
    console.error('Error downloading receipt:', error);
    throw new Error('Failed to download receipt');
  }
};

// Get contract template
export const getContractTemplate = async (): Promise<{
  id: number;
  title: string;
  content: string;
  terms: string[];
}> => {
  const response = await api.get('/contracts/template');
  return response.data;
};

// Update contract template (admin only)
export const updateContractTemplate = async (templateData: {
  title: string;
  content: string;
  terms: string[];
}): Promise<{
  id: number;
  title: string;
  content: string;
  terms: string[];
}> => {
  const response = await api.put('/admin/contracts/template', templateData);
  return response.data;
};

// Get all contracts for a user
export const getUserContracts = async (userEmail: string): Promise<{
  id: number;
  bookingId: number;
  contractUrl: string;
  generatedAt: string;
  status: 'active' | 'expired' | 'cancelled';
}[]> => {
  const response = await api.get(`/contracts/user/${userEmail}`);
  return response.data;
};

// Get all receipts for a user
export const getUserReceipts = async (userEmail: string): Promise<{
  id: number;
  bookingId: number;
  receiptUrl: string;
  generatedAt: string;
  amount: number;
}[]> => {
  const response = await api.get(`/receipts/user/${userEmail}`);
  return response.data;
};

// Preview contract (without downloading)
export const previewContract = async (contractUrl: string): Promise<string> => {
  try {
    const response = await api.get(contractUrl, {
      responseType: 'blob',
    });
    
    // Convert blob to data URL for preview
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(response.data);
    });
  } catch (error) {
    console.error('Error previewing contract:', error);
    throw new Error('Failed to preview contract');
  }
};

// Preview receipt (without downloading)
export const previewReceipt = async (receiptUrl: string): Promise<string> => {
  try {
    const response = await api.get(receiptUrl, {
      responseType: 'blob',
    });
    
    // Convert blob to data URL for preview
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(response.data);
    });
  } catch (error) {
    console.error('Error previewing receipt:', error);
    throw new Error('Failed to preview receipt');
  }
};

// ==================== HELPER FUNCTIONS ====================

export const formatContractFileName = (bookingId: number, userName: string): string => {
  const sanitizedName = userName.replace(/[^a-zA-Z0-9]/g, '_');
  const date = new Date().toISOString().split('T')[0];
  return `Contract_${sanitizedName}_${bookingId}_${date}.pdf`;
};

export const formatReceiptFileName = (bookingId: number, userName: string): string => {
  const sanitizedName = userName.replace(/[^a-zA-Z0-9]/g, '_');
  const date = new Date().toISOString().split('T')[0];
  return `Receipt_${sanitizedName}_${bookingId}_${date}.pdf`;
};

export const validateContractUrl = (url: string): boolean => {
  try {
    new URL(url);
    return url.toLowerCase().includes('contract') || url.toLowerCase().includes('pdf');
  } catch {
    return false;
  }
};

export const validateReceiptUrl = (url: string): boolean => {
  try {
    new URL(url);
    return url.toLowerCase().includes('receipt') || url.toLowerCase().includes('pdf');
  } catch {
    return false;
  }
};

// Generate and download contract directly from backend
export const generateAndDownloadContract = async (bookingId: number, fileName?: string): Promise<void> => {
  try {
    // Generate contract from backend
    const generateResponse = await api.post(`/contracts/generate/${bookingId}`);
    const { contractUrl, contractContent } = generateResponse.data;
    
    // Create blob from the contract content
    const blob = new Blob([contractContent], { type: 'text/plain' });
    const defaultFileName = `contract_${bookingId}_${new Date().toISOString().split('T')[0]}.txt`;
    
    // Download the file
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName || defaultFileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
  } catch (error) {
    console.error('Error generating and downloading contract:', error);
    throw new Error('Failed to generate and download contract');
  }
};

// Generate and download receipt directly from backend
export const generateAndDownloadReceipt = async (bookingId: number, fileName?: string): Promise<void> => {
  try {
    // Generate receipt from backend
    const generateResponse = await api.post(`/receipts/generate/${bookingId}`);
    const { receiptUrl, receiptContent } = generateResponse.data;
    
    // Create blob from the receipt content
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const defaultFileName = `receipt_${bookingId}_${new Date().toISOString().split('T')[0]}.txt`;
    
    // Download the file
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName || defaultFileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
  } catch (error) {
    console.error('Error generating and downloading receipt:', error);
    throw new Error('Failed to generate and download receipt');
  }
};

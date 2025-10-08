// src/services/mockDocumentService.ts
// Mock service for generating contracts and receipts when backend is not available

export interface MockContractData {
  bookingId: number;
  userEmail: string;
  userName: string;
  lockerNumber: string;
  location: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
}

export interface MockReceiptData {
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
}

// Generate a mock PDF blob for contracts
export const generateMockContractPDF = (data: MockContractData): Blob => {
  const contractContent = `
===============================================
           LOCKER RENTAL CONTRACT
===============================================

Contract ID: CONTRACT-${data.bookingId}
Generated Date: ${new Date().toLocaleDateString()}
Generated Time: ${new Date().toLocaleTimeString()}

===============================================
              RENTAL DETAILS
===============================================
Locker Number: ${data.lockerNumber}
Location: ${data.location}
Rental Period: ${new Date(data.startDate).toLocaleDateString()} to ${new Date(data.endDate).toLocaleDateString()}
Total Amount: $${data.totalAmount.toFixed(2)} CAD

===============================================
             TENANT INFORMATION
===============================================
Name: ${data.userName}
Email: ${data.userEmail}

===============================================
           TERMS AND CONDITIONS
===============================================
1. The tenant agrees to use the locker responsibly and not store 
   prohibited items including but not limited to hazardous materials,
   illegal substances, or items that may cause damage.

2. The locker must be returned in the same condition as received.
   Any damage beyond normal wear and tear will result in 
   additional charges.

3. The tenant is responsible for maintaining the security of their
   locker and must not share access codes or keys with others.

4. The rental period is non-refundable once payment is processed.
   No partial refunds will be provided for early termination.

5. Early termination requires 30 days written notice to the
   administration office.

6. Sheridan College reserves the right to inspect lockers for
   security and safety purposes with reasonable notice.

7. The tenant must comply with all Sheridan College policies
   and procedures while using the locker facility.

===============================================
                SIGNATURES
===============================================
Tenant Signature: ${data.userName}
Date: ${new Date().toLocaleDateString()}

Authorized Representative: Sheridan College Administration
Date: ${new Date().toLocaleDateString()}

===============================================
This contract is legally binding and governed by the laws
of Ontario, Canada.

Sheridan College
Locker Management System
1430 Trafalgar Road, Oakville, ON L6H 2L1
Phone: (905) 845-9430
Email: lockers@sheridancollege.ca
===============================================
  `;

  // Create a text file blob
  const blob = new Blob([contractContent], { type: 'text/plain' });
  return blob;
};

// Generate a mock PDF blob for receipts
export const generateMockReceiptPDF = (data: MockReceiptData): Blob => {
  const receiptContent = `
===============================================
              PAYMENT RECEIPT
===============================================

Receipt ID: RECEIPT-${data.bookingId}
Generated Date: ${new Date().toLocaleDateString()}
Generated Time: ${new Date().toLocaleTimeString()}

===============================================
              PAYMENT DETAILS
===============================================
Locker Number: ${data.lockerNumber}
Location: ${data.location}
Rental Period: ${new Date(data.startDate).toLocaleDateString()} to ${new Date(data.endDate).toLocaleDateString()}

===============================================
             BILLING INFORMATION
===============================================
Customer Name: ${data.userName}
Email Address: ${data.userEmail}

===============================================
             PAYMENT BREAKDOWN
===============================================
Subtotal:                    $${data.subtotal.toFixed(2)} CAD
Tax (13% HST):              $${data.tax.toFixed(2)} CAD
-----------------------------------------------
TOTAL AMOUNT:               $${data.totalAmount.toFixed(2)} CAD

===============================================
             PAYMENT INFORMATION
===============================================
Payment Date: ${new Date(data.paymentDate).toLocaleDateString()}
Payment Method: Credit Card
Transaction Status: Completed
Transaction ID: TXN-${data.bookingId}-${Date.now()}

===============================================
                THANK YOU!
===============================================
Thank you for choosing Sheridan College
Locker Management System.

Your payment has been processed successfully.
Please keep this receipt for your records.

For any questions or concerns, please contact:
Email: lockers@sheridancollege.ca
Phone: (905) 845-9430

===============================================
Sheridan College
Locker Management System
1430 Trafalgar Road, Oakville, ON L6H 2L1
Website: www.sheridancollege.ca
===============================================
  `;

  // Create a text file blob
  const blob = new Blob([receiptContent], { type: 'text/plain' });
  return blob;
};

// Download a blob as a file
export const downloadBlob = (blob: Blob, fileName: string): void => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// Mock API responses
export const mockGenerateContract = async (bookingId: number): Promise<{
  contractUrl: string;
  contractId: string;
}> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    contractUrl: `mock://contracts/${bookingId}.pdf`,
    contractId: `CONTRACT-${bookingId}`
  };
};

export const mockGenerateReceipt = async (bookingId: number): Promise<{
  receiptUrl: string;
  receiptId: string;
}> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    receiptUrl: `mock://receipts/${bookingId}.pdf`,
    receiptId: `RECEIPT-${bookingId}`
  };
};

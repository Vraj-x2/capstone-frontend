// --- Duration Options ---
export enum DurationOption {
  QUARTERLY = 'QUARTERLY',
  TWO_QUARTERS = 'TWO_QUARTERS', 
  YEARLY = 'YEARLY'
}

// --- Locker Location ---
export interface LockerLocation {
    id?: number;
    building: string;
    floor: string;
  }
  
  // --- Locker ---
  export interface Locker {
    id: number;
    lockerNumber: string;
    active: boolean;
    online: boolean;
    basePrice: number;   
    location: LockerLocation;
  }
  
  // --- Booking ---
  export interface Booking {
    id: number;
    userEmail: string; // you switched to email in backend
    userName: string;
    locker: Locker;
    status: "PENDING" | "PAID" | "CANCELLED" | "PENDING_CANCELLATION" | "DECLINED_CANCELLATION";
    startDate: string;
    endDate: string;
    totalAmount: number;
    createdAt: string;
  
    // 🔥 add these to match backend
    receiptUrl?: string;
    contractUrl?: string;
    
    // Cancellation fields
    cancellationReason?: string;
    cancellationRequestDate?: string;
    cancellationProcessedDate?: string;
    cancellationProcessedBy?: string;
    refundAmount?: number;
  }
  
  
  // --- Contract Template ---
  export interface ContractTemplate {
    id: number;
    name: string;
    content: string; // contract text/HTML
    createdAt: string;
  }
  
  // --- Pricing Rule ---
  export interface PricingRule {
    id: number;
    durationMonths: number;
    multiplier: number;
  }
  
  // --- Room Assignment ---
  export interface RoomAssignment {
    id: number;
    coordinatorId: number; // userId of professor/faculty
    department: string;
    roomNumber: string;
  }
  
// --- User ---
export interface User {
  id: number;
  username: string;
  email: string;
  role: "Student" | "Professor" | "Admin" | "Other"; // must match backend enum Role
  birthdate?: string;
  gender?: "Male" | "Female" | "Other";
  address?: string;
  city?: string;
  country?: string;
  bio?: string;
  status?: string;
  socialLinks?: string;
  profilePicture?: string;
  department?: string;
}

// --- Message ---
export interface Message {
  id?: number;
  senderId: number;
  receiverId: number;
  content: string;
  timestamp: string;
}

// --- Room Post ---
export interface RoomPost {
  id?: number;
  room: string;
  date: string;
  startTime: string;
  endTime: string;
  postedBy: string;
  description: string;
  location: string;
  capacity: number;
  resources: string;
  users?: User;
}

// --- Room Request ---
export interface RoomRequest {
  id?: number;
  date: string;
  startTime: string;
  endTime: string;
  description: string;
  location: string;
  capacity: number;
  resources: string;
  postedBy?: string;
  users?: User;
}

// --- Booked Room ---
export interface BookedRoom {
  id?: number;
  room: string;
  date: string;
  startTime: string;
  endTime: string;
  postedBy: string;
  description?: string;
  location?: string;
  capacity?: number;
  resources?: string;
  bookedBy: string;
  users?: User;
  fulfilledRequest?: boolean; // Indicates if this booking is from a fulfilled room request
}

// --- Dashboard Entry ---
export interface DashboardEntry {
  id?: number;
  room: string;
  date: string;
  startTime: string;
  endTime: string;
  day: string;
  subject: string;
  users?: User;
}

// --- Checkout Request ---
export interface CheckoutRequest {
  lockerId: number;
  userEmail: string;
  userName: string;
  duration: string; // DurationOption enum: 'QUARTERLY', 'TWO_QUARTERS', 'YEARLY'
  startDate: string;
}

// --- Checkout Summary ---
export interface CheckoutSummary {
  bookingId: number;
  building: string;
  floor: string;
  lockerNumber: string;
  duration: string;
  startDate: string;
  endDate: string;
  priceSubTotal: number;
  taxAmount: number;
  feesAmount: number;
  totalAmount: number;
  paymentIntent: string;
  status: string;
}
  
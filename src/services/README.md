# API Services Documentation

This directory contains all the API service functions that connect the frontend to the backend controllers. The services are organized by domain for better maintainability.

## Service Structure

```
src/services/
├── index.ts              # Central export file
├── api.ts                # Main API service (re-exports all services)
├── http.ts               # HTTP client configuration
├── userService.ts        # User management and authentication
├── lockerService.ts      # Locker operations (public and admin)
├── messageService.ts     # Messaging system
├── roomService.ts        # Room booking and management
├── dashboardService.ts   # Dashboard entries
├── paymentService.ts     # Payment and checkout
├── authService.ts        # Legacy auth service
├── bookingService.ts     # Legacy booking service
└── reportService.ts      # Legacy report service
```

## Quick Start

```typescript
import { 
  getAllUsers, 
  getAvailableLockers, 
  createRoomPost,
  sendMessage 
} from '../services';
```

## Service Categories

### 1. User Services (`userService.ts`)

**Authentication:**
- `registerUser(userData)` - Register a new user
- `loginUser(username, password)` - Login user
- `logoutUser()` - Logout current user
- `checkAuth()` - Check authentication status

**User Management:**
- `getAllUsers(role?)` - Get all users, optionally filter by role
- `getUserById(id)` - Get user by ID
- `createUser(userData)` - Create new user
- `updateUser(id, userData)` - Update user
- `deleteUser(id)` - Delete user
- `getCurrentUser()` - Get current logged-in user
- `getUserByUsername(username)` - Get user by username

**Helper Functions:**
- `getUsersByRole(role)` - Get users by specific role
- `getProfessors()` - Get all professors
- `getStudents()` - Get all students
- `getAdmins()` - Get all admins
- `getUserDisplayName(user)` - Get display name for user
- `getUserInitials(user)` - Get initials for avatar

### 2. Locker Services (`lockerService.ts`)

**Public Operations:**
- `getAvailableLockers()` - Get all available lockers
- `bookLocker(lockerId, userEmail, userName, durationMonths)` - Book a locker
- `getUserBookings(email)` - Get user's bookings
- `cancelBooking(id)` - Cancel a booking
- `extendBooking(id, months)` - Extend a booking

**Admin Operations:**
- `createLockerLocation(locationData)` - Create locker location
- `createLocker(lockerData)` - Create new locker
- `toggleLockerStatus(id, active, online)` - Toggle locker status
- `updateLocker(id, lockerData)` - Update locker details
- `deleteLocker(id)` - Delete locker
- `savePricingRule(pricingData)` - Save pricing rule
- `saveContractTemplate(templateData)` - Save contract template
- `getLockerReport()` - Get locker report summary
- `getLockerStats()` - Get extended locker statistics
- `uploadLockersCSV(file)` - Bulk upload lockers via CSV

**Room Assignment Management:**
- `getRoomAssignments()` - Get all room assignments
- `assignRoom(coordinatorId, department, roomNumber)` - Assign room to professor
- `updateRoomAssignment(id, assignmentData)` - Update room assignment
- `deleteRoomAssignment(id)` - Delete room assignment

### 3. Message Services (`messageService.ts`)

- `sendMessage(messageData)` - Send a message
- `getMessagesBetween(user1Id, user2Id)` - Get messages between two users

**Helper Functions:**
- `formatMessageTime(timestamp)` - Format message timestamp
- `isMessageFromCurrentUser(message, currentUserId)` - Check if message is from current user

### 4. Room Services (`roomService.ts`)

**Room Posts:**
- `createRoomPost(roomPostData)` - Create room post
- `fetchRoomPosts()` - Get all room posts
- `fetchRoomPostById(id)` - Get room post by ID
- `deleteRoomPost(id)` - Delete room post
- `getRoomPostsByUsername(username)` - Get room posts by username

**Room Requests:**
- `createRoomRequest(roomRequestData)` - Create room request
- `fetchRoomRequests()` - Get all room requests
- `deleteRoomRequest(id)` - Delete room request
- `getRoomRequestsByUsername(username)` - Get room requests by username

**Booked Rooms:**
- `bookRoom(bookedRoomData)` - Book a room
- `fetchBookedRooms()` - Get all booked rooms
- `getBookedRoomById(id)` - Get booked room by ID
- `getBookedRoomsByUsername(username)` - Get booked rooms by username
- `deleteBookedRoom(id)` - Delete booked room

**Helper Functions:**
- `formatRoomTime(startTime, endTime)` - Format room time range
- `formatRoomDate(dateString)` - Format room date
- `isRoomAvailable(roomPost)` - Check if room is available
- `getRoomCapacityStatus(roomPost, currentBookings)` - Get capacity status

### 5. Dashboard Services (`dashboardService.ts`)

- `addDashboardEntry(dashboardData)` - Add dashboard entry
- `getDashboardEntriesByUsername(username)` - Get dashboard entries by username
- `deleteDashboardEntry(id)` - Delete dashboard entry

**Helper Functions:**
- `formatDashboardDate(dateString)` - Format dashboard date
- `truncateContent(content, maxLength)` - Truncate content
- `sortDashboardEntries(entries, sortBy)` - Sort dashboard entries

### 6. Payment Services (`paymentService.ts`)

- `startCheckout(checkoutData)` - Start checkout process
- `mockPaymentSucceed(bookingId)` - Mock successful payment

**Helper Functions:**
- `formatCurrency(amount, currency)` - Format currency
- `calculateTax(subtotal, taxRate)` - Calculate tax
- `calculateTotal(subtotal, tax, fees)` - Calculate total
- `formatPaymentStatus(status)` - Format payment status

## Type Definitions

All services use TypeScript interfaces defined in `src/types/index.ts`:

```typescript
// Core types
interface User { id: number; username: string; email: string; role: string; ... }
interface Locker { id: number; lockerNumber: string; active: boolean; ... }
interface Booking { id: number; userEmail: string; locker: Locker; ... }
interface Message { id?: number; senderId: number; receiverId: number; ... }
interface RoomPost { id?: number; room: string; date: string; ... }
interface RoomRequest { id?: number; date: string; startTime: string; ... }
interface BookedRoom { id?: number; roomNumber: string; date: string; ... }
interface DashboardEntry { id?: number; title: string; content: string; ... }
```

## Error Handling

All services include proper error handling and will throw errors that can be caught by components:

```typescript
try {
  const users = await getAllUsers();
  setUsers(users);
} catch (error) {
  console.error('Failed to load users:', error);
  setError('Failed to load users');
}
```

## HTTP Configuration

The HTTP client is configured in `http.ts` with:
- Base URL: `http://localhost:8085/api`
- Credentials: enabled for session management
- Request/Response interceptors for logging
- Automatic redirect to login on 401 errors

## Backend Controller Mapping

| Service Function | Backend Controller | Endpoint |
|------------------|-------------------|----------|
| `getAllUsers()` | UserController | `GET /users` |
| `loginUser()` | AuthController | `POST /auth/login` |
| `getAvailableLockers()` | LockerPublicController | `GET /lockers` |
| `bookLocker()` | LockerPublicController | `POST /bookings` |
| `createLocker()` | AdminController | `POST /admin/locker/lockers` |
| `sendMessage()` | MessageController | `POST /messages` |
| `createRoomPost()` | Prof_RoomBookController | `POST /profRoomBook/roomPost` |
| `addDashboardEntry()` | DashBoardController | `POST /dashboard/add` |
| `startCheckout()` | CheckoutController | `POST /checkout` |

## Usage Examples

### Basic User Operations
```typescript
import { getAllUsers, createUser, updateUser } from '../services';

// Get all users
const users = await getAllUsers();

// Create new user
const newUser = await createUser({
  username: 'john_doe',
  email: 'john@example.com',
  password: 'password123',
  role: 'Student'
});

// Update user
const updatedUser = await updateUser(1, { bio: 'Updated bio' });
```

### Locker Operations
```typescript
import { getAvailableLockers, bookLocker, getUserBookings } from '../services';

// Get available lockers
const lockers = await getAvailableLockers();

// Book a locker
const booking = await bookLocker(1, 'user@example.com', 'John Doe', 6);

// Get user bookings
const bookings = await getUserBookings('user@example.com');
```

### Room Management
```typescript
import { createRoomPost, fetchRoomPosts, bookRoom } from '../services';

// Create room post
const roomPost = await createRoomPost({
  room: 'Room 101',
  date: '2024-01-15',
  startTime: '09:00',
  endTime: '10:30',
  description: 'Lecture on Data Structures',
  location: 'Building A',
  capacity: 30,
  resources: 'Projector, Whiteboard'
});

// Get all room posts
const posts = await fetchRoomPosts();

// Book a room
const bookedRoom = await bookRoom({
  roomNumber: 'Room 101',
  date: '2024-01-15',
  startTime: '09:00',
  endTime: '10:30',
  bookedBy: 'john_doe'
});
```

### Messaging
```typescript
import { sendMessage, getMessagesBetween } from '../services';

// Send message
const message = await sendMessage({
  senderId: 1,
  receiverId: 2,
  content: 'Hello, how are you?'
});

// Get messages between users
const messages = await getMessagesBetween(1, 2);
```

## Legacy Compatibility

The following functions are kept for backward compatibility but are not implemented in the backend:
- `updateRoomPost()` - Not implemented in backend
- `getRoomRequestById()` - Not implemented in backend  
- `updateRoomRequest()` - Not implemented in backend

These functions will log warnings and throw errors when called.

## Testing

Use the `ServiceDemo` component (`src/pages/ServiceDemo.tsx`) to test all services:

```typescript
import ServiceDemo from '../pages/ServiceDemo';

// Add to your routing
<Route path="/demo" element={<ServiceDemo />} />
```

This component provides buttons to test each service category and displays the results.

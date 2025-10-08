# Bootstrap Data Visibility Guide

This guide outlines where all the bootstrap data created in `Prof_BootStrapsData.java` should be visible in the frontend application.

## Bootstrap Data Created

### 1. Users (10 total)
- **Admin User**: `admin` (admin@sheridancollege.ca)
- **Professor Users**: 
  - `john_doe` (john.doe@sheridancollege.ca) - Computer Science
  - `jane_smith` (jane.smith@sheridancollege.ca) - Software Engineering
  - `dr_brown` (dr.brown@sheridancollege.ca) - Physics
  - `prof_wilson` (prof.wilson@sheridancollege.ca) - Chemistry
  - `dr_davis` (dr.davis@sheridancollege.ca) - Biology
  - `prof_miller` (prof.miller@sheridancollege.ca) - Mathematics
  - `dr_taylor` (dr.taylor@sheridancollege.ca) - Engineering
  - `prof_anderson` (prof.anderson@sheridancollege.ca) - Data Science
  - `dr_thomas` (dr.thomas@sheridancollege.ca) - Machine Learning

### 2. Room Posts (45 total)
- 5 room posts per professor (9 professors × 5 = 45 posts)
- Each post includes: room, date, start/end time, description, location, capacity, resources
- Posts are scheduled for the next 5 days from creation date

### 3. Room Requests (18 total)
- 2 room requests per professor (9 professors × 2 = 18 requests)
- Each request includes: description, date, start/end time, location, capacity, resources

### 4. Schedule Entries (45 total)
- 5 schedule entries per professor (9 professors × 5 = 45 entries)
- Each entry includes: room, subject, day, date, start/end time
- Covers Monday through Friday for each professor

### 5. Notifications (17 total)
- 1 system welcome notification for admin
- 5 room post notifications for admin
- 3 room request notifications for admin
- 9 user-specific welcome notifications (one per professor)

## Where to See Bootstrap Data in Frontend

### Admin Dashboard (`/admin/dashboard`)
**Login as**: `admin` / `admin123`

**Visible Data**:
- **Stats Cards**: 
  - Total Users: 10
  - Total Room Posts: 45
  - Total Room Requests: 18
  - Active/Past Room Posts: Split based on current date
  - Active/Past Room Requests: Split based on current date
  - Unread Notifications: 17
  - Total Schedule Entries: 45

- **Recent Room Posts**: Last 5 room posts from all professors
- **Recent Room Requests**: Last 5 room requests from all professors
- **Notifications**: All notifications for admin user
- **Schedule Overview**: All schedule entries from all professors

### Faculty Dashboard (`/dashboard`)
**Login as any professor**: e.g., `john_doe` / `password123`

**Visible Data**:
- **Schedule & Rooms Card**: Shows professor's 5 schedule entries
- **Room Availability Card**: Shows all available room posts
- **Your Classes Card**: Shows today's classes for the professor

### Browse Available Rooms (`/dashboard/booking`)
**Login as any user**

**Visible Data**:
- **All Room Posts**: All 45 room posts from bootstrap data
- **Filter Options**: Active/Past/All posts
- **Search & Sort**: By room, date, capacity
- **Room Details**: Complete information for each room post

### Post Room (`/dashboard/post-room`)
**Login as any professor**

**Visible Data**:
- **Your Posted Rooms**: Shows only the 5 room posts created by the logged-in professor
- **Filter Options**: All/Active/Past posts
- **Form**: To create new room posts

### Post Room Request (`/dashboard/new-room-request`)
**Login as any professor**

**Visible Data**:
- **All Room Requests**: Shows all 18 room requests from bootstrap data
- **Your Requests**: Shows only the 2 requests created by the logged-in professor
- **Filter Options**: All/Active/Past requests
- **Form**: To create new room requests

### Schedule Manager (`/dashboard/schedule-manager`)
**Login as any professor**

**Visible Data**:
- **Your Schedule**: Shows the 5 schedule entries for the logged-in professor
- **Edit/Delete**: Options to modify existing schedule entries
- **Add New**: Form to create new schedule entries

### Notifications
**Login as admin or any professor**

**Visible Data**:
- **Admin**: All 17 notifications (system, room posts, room requests, user welcomes)
- **Professors**: 1 welcome notification per professor
- **Notification Bell**: Shows unread count in header

## Testing Instructions

1. **Start Backend**: Ensure Spring Boot application is running on port 8080
2. **Start Frontend**: Ensure React application is running on port 5173
3. **Test Admin Access**:
   - Login with `admin` / `admin123`
   - Navigate to `/admin/dashboard`
   - Verify all stats show correct numbers
   - Check that all data sections are populated

4. **Test Professor Access**:
   - Login with any professor credentials (e.g., `john_doe` / `password123`)
   - Navigate through all dashboard pages
   - Verify user-specific data is shown correctly
   - Check that global data (all room posts/requests) is visible

5. **Test Data Consistency**:
   - Verify room posts match schedule entries for each professor
   - Check that dates and times are consistent
   - Ensure all relationships between users, posts, requests, and schedules are correct

## Expected Behavior

- **Data Loading**: All pages should load bootstrap data automatically
- **User Context**: Each user should see their own data plus relevant global data
- **Real-time Updates**: New posts/requests should appear immediately
- **Filtering**: All filter options should work correctly with bootstrap data
- **Notifications**: Notification system should show appropriate notifications for each user

## Troubleshooting

If bootstrap data is not visible:

1. **Check Backend**: Ensure `Prof_BootStrapsData.java` ran successfully (check console logs)
2. **Check Database**: Verify data exists in database tables
3. **Check API Endpoints**: Test API endpoints directly (e.g., `/api/profRoomBook/roomPost`)
4. **Check Frontend Console**: Look for any JavaScript errors or API call failures
5. **Check Network Tab**: Verify API calls are successful and returning data

## Data Relationships

- **Users** → **Room Posts**: Each professor has 5 room posts
- **Users** → **Room Requests**: Each professor has 2 room requests  
- **Users** → **Schedule Entries**: Each professor has 5 schedule entries
- **Users** → **Notifications**: Admin gets system notifications, professors get welcome notifications
- **Room Posts** ↔ **Schedule Entries**: Should have matching rooms, subjects, and times for consistency


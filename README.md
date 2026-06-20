# VibeTickets — Premium Event Ticket Booking System

VibeTickets is a full-stack web application designed for interactive event ticket booking. It features a responsive seat grid layout, 10-minute temporary seat reservation holds with live visual countdowns, and instant ticket booking confirmation.

## 🚀 How to Run the Application

Follow these steps to set up and run the system locally.

### Prerequisites
- **Node.js** (v18+ recommended)
- **Docker** (to run the MongoDB instance)

---

### 1. Database Setup (MongoDB via Docker)
Run a MongoDB container on the default port `27017`:
```bash
docker run -d --name mongodb -p 27017:27017 mongo:latest
```

---

### 2. Backend Server Setup
1. Open a terminal and navigate to the `Server` directory:
   ```bash
   cd Server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed the database with sample events and seats:
   ```bash
   npm run seed
   ```
4. Start the Express server:
   ```bash
   npm start
   ```
   *The server will start on port `5050` (configured to avoid port conflicts).*

---

### 3. Frontend Client Setup
1. Open a new terminal and navigate to the `Client` directory:
   ```bash
   cd Client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev -- --port 3000 --host 0.0.0.0
   ```
4. Open your browser and navigate to `http://localhost:3000` to start using the app.

---

## 🛠️ Design Decisions & Concurrency Architecture

### Preventing Double Bookings (Race Condition Safety)
To prevent two users from booking the exact same seat simultaneously, the application uses an **Atomic Seat Reservation with Token-Based Locks** strategy instead of MongoDB Transactions:

1. **Why avoid traditional transactions?**
   MongoDB transactions require a Replica Set deployment. If a user runs a standalone database locally, transactions will fail.
2. **Atomic Rollback Solution**:
   - When a user reserves seats, the backend generates a unique `lockToken` (UUID/ObjectId string) and an expiration timestamp (10 minutes in the future).
   - We execute a single `updateMany` query:
     ```javascript
     const lockResult = await Seat.updateMany(
       {
         eventId,
         seatNumber: { $in: seatNumbers },
         status: 'available'
       },
       {
         $set: {
           status: 'reserved',
           lockedBy: lockToken,
           lockExpiresAt: expiresAt
         }
       }
     );
     ```
   - **Verification**: If the number of modified documents (`lockResult.modifiedCount`) matches the number of requested seats, the lock was fully successful. We then create a `Reservation` record.
   - **Rollback on Partial Matches**: If `modifiedCount` is less than requested (meaning someone else just locked one of the seats, or it is already booked), we revert only the seats locked by our unique token:
     ```javascript
     await Seat.updateMany(
       {
         eventId,
         seatNumber: { $in: seatNumbers },
         status: 'reserved',
         lockedBy: lockToken
       },
       {
         $set: { status: 'available' },
         $unset: { lockedBy: "", lockExpiresAt: "" }
      }
     );
     ```
   This approach guarantees **100% race-condition safety** on any MongoDB setup, standalone or replica set.

### Proactive Hold Expiration
To release seats whose 10-minute hold has expired:
1. **Background Cleanup**: A periodic timer runs every 10 seconds on the server, resetting expired seat locks and deleting expired reservation documents.
2. **On-Demand Middleware**: To prevent any latency-related race conditions (e.g. checking a seat right before the background job runs), an express middleware runs the cleanup before *every* critical request (`GET /api/events`, `POST /api/reserve`, `POST /api/bookings`). This guarantees the user always views real-time, accurate seat status.

---

## 📝 Assumptions & Notes
- **User Authentication**: Built a basic mock authentication flow where users enter a username. This username is stored in local storage and sent in API requests to associate reservations and bookings.
- **Seat Mapping**: Events are seeded with a default set of seats (e.g. 36 to 60 seats) starting from seat number 1.
- **Countdown Circle**: The circular progress ring in the reservation timer dynamically calculates the remaining time using the server's ISO timestamp, ensuring accuracy across client refreshes.

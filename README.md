# QueueLess - Smart Virtual Token & Queue Management System

QueueLess is a real-time, virtual queue and appointment token management system designed to minimize physical wait lines. Customers can book service appointments remotely, receive sequential daily tokens, and track their queue position live via real-time WebSocket updates. Administrators can view metrics on a centralized dashboard and control counters by calling the next customer.

---

## 🚀 Key Features
* **Virtual Ticketing**: Daily sequential tokens generated dynamically per department.
* **Live Queue Ticker**: Real-time position counts and countdown timer updates using Socket.io.
* **Admin Control Desk**: real-time counter dashboard showing active customer sessions, wait metrics, and single-click "Call Next" operations.
* **Business Analytics**: High-quality visual chart panels showing hourly booking load, average waiting trends, and departmental traffic shares.
* **Automated Notifications**: Interactive browser notifications and email alerts when a customer's turn is called.

---

## 🛠️ Technology Stack
* **Frontend**: React (Vite), TailwindCSS, Framer Motion, Recharts, Lucide Icons, Socket.io-client.
* **Backend**: Node.js, Express, MongoDB (Mongoose), Socket.io, Nodemailer.
* **Database**: MongoDB (utilizing compound unique indexing to handle daily token cycles).

---

## 📦 Installation & Setup

### 1. Prerequisites
Ensure you have the following installed on your machine:
* [Node.js](https://nodejs.org/) (v16+)
* [MongoDB](https://www.mongodb.com/) (running locally or a cloud database connection string)

---

### 2. Configuration Settings
1. Navigate to the `/server` folder.
2. Duplicate the `.env.example` file and rename it to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Set your custom `JWT_SECRET` and port values inside `server/.env`.

---

### 3. Install Dependencies
Install all package dependencies for both components:

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install --legacy-peer-deps
```

---

### 4. Database Seeding
Initialize the database with services, administrative users, and customer bookings:

```bash
cd server
npm run seed
```

Seeded credentials for testing:
* **Admin User**: `admin@queueless.com` / Password: `Admin@123`
* **Test Customer**: `user@queueless.com` / Password: `User@123`

---

## 💻 Running the Application

To run the application locally, start both the server and the client in separate terminal windows:

### Start the Backend API Server:
```bash
cd server
npm run dev
```
*Backend runs on: `http://localhost:5000`*

### Start the Frontend Client:
```bash
cd client
npm run dev
```
*Frontend client runs on: `http://localhost:5173`*

---

## 📂 Project Structure

```
QueLess/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/    # Reusable UI/Layout widgets
│   │   ├── context/       # Auth & Socket.io provider states
│   │   ├── hooks/         # Notification & Queue hooks
│   │   └── pages/         # Booking & Admin Dashboard views
│   ├── eslint.config.js
│   └── package.json
│
├── server/                 # Express Backend API
│   ├── middleware/        # JWT Authentication shields
│   ├── models/            # Mongoose schemas (User, Token, etc)
│   ├── routes/            # API endpoints (Queue, Analytics)
│   ├── services/          # Mail & Recalculation logic
│   ├── socket/            # Socket.io connection handlers
│   ├── seed.js            # MongoDB seed script
│   └── package.json
│
└── .gitignore             # Git ignore file (excludes secrets)
```

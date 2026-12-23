# IMovies — Online Movie Ticket Booking Platform

**IMovies** is a seamless full-stack cinema booking web application that allows users to browse movies, explore showtimes across theaters and cities, and reserve seats with **real-time availability tracking**. Built with **React.js, Bootstrap 5, Node.js, Express.js, MongoDB, JWT**, and **Socket.IO**, it delivers a polished client-server architecture with secure authentication, atomic double-booking protection, digital M-tickets, and an admin management dashboard.

---

## Key Features

- **Browse & Discover Movies**: Featured hero carousel, *Now Showing* and *Coming Soon* sections, live search, genre/language/status filters, and sorting.
- **Movie Details & Showtimes**: High-resolution artwork, synopsis, cast & crew, embedded trailer modal, city-aware theater filtering, and multi-day showtime selection.
- **Real-Time Seat Availability Tracking**: Interactive cinema seat grid (**Silver**, **Gold Executive**, **VIP Recliner**) powered by **Socket.IO**. Seats selected by one viewer are instantly locked for 5 minutes across all connected browsers.
- **Atomic Booking Protection**: Server-authoritative pricing and MongoDB atomic conditional updates prevent double-booking race conditions.
- **Secure User Authentication**: Registration, sign-in, password hashing (`bcryptjs`), **JWT** bearer token protection, role-based access control (`user` / `admin`), and profile management.
- **Booking Management & M-Tickets**: View booking history, open printable digital tickets with deterministic QR-style reference matrices, and cancel bookings to release seats immediately.
- **Admin Dashboard**: KPI overview (revenue, tickets sold, movies, showtimes), recent bookings table, add/remove movies, and schedule showtimes.

---

## Tech Stack & Skills

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, JavaScript (ES6+), React.js (Vite), Bootstrap 5, Bootstrap Icons, React Router, Axios, Socket.IO Client |
| **Backend** | Node.js, Express.js, Asynchronous JavaScript (`async/await`), Socket.IO, Helmet, CORS, Morgan, Rate Limiting |
| **Database** | MongoDB, Mongoose ODM |
| **Security & Auth** | JSON Web Token (JWT), `bcryptjs` password hashing |

---

## System Requirements

### 1. Software Requirements

- **Operating System**: Windows 10/11, macOS, or Linux
- **Node.js**: v16 or above ([Download Node.js](https://nodejs.org/))
- **npm**: v8 or above (bundled with Node.js)
- **MongoDB**: Local MongoDB Community Server or MongoDB Atlas cluster ([Download MongoDB](https://www.mongodb.com/try/download/community))
- **Browser**: Latest Google Chrome, Firefox, Edge, or Safari
- **API Testing Tool**: Postman (optional, for testing REST APIs)
- **Code Editor**: Visual Studio Code (recommended)

### 2. Hardware Requirements

- **Processor**: Intel Core i5 (8th Gen or above) / AMD Ryzen 5 or better
- **RAM**: Minimum 8 GB (16 GB recommended)
- **Storage**: At least 1 GB free disk space
- **Display**: 1366×768 or higher

---

## Project Structure

```text
imovies/
├── package.json              # Root convenience scripts
├── scripts/
│   └── dev.js                # Runs Express server & Vite client together
├── docs/
│   ├── API.md                # Complete REST API, Socket.IO & Postman guide
│   └── ARCHITECTURE.md       # System design, data models & real-time flow
├── server/
│   ├── .env.example          # Environment variable template
│   ├── package.json
│   └── src/
│       ├── index.js          # Express + HTTP + Socket.IO entry point
│       ├── config/db.js      # MongoDB connection manager
│       ├── models/           # User, Movie, Theater, Showtime, Booking
│       ├── controllers/      # Route handlers for auth, movies, shows, bookings, admin
│       ├── routes/           # Modular Express routers
│       ├── middleware/       # JWT auth guard & centralized error handler
│       ├── utils/            # JWT helper, seat pricing & Socket.IO lock engine
│       └── seed/seedData.js  # Sample movies, theaters, showtimes & demo users
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js        # Dev server + /api & /socket.io proxy
    ├── public/images/        # Local cinema poster artwork
    └── src/
        ├── main.jsx          # Bootstrap CSS/JS + React root
        ├── index.css         # Custom dark cinema theme layered on Bootstrap 5
        ├── App.jsx           # Client-side routes & layout shell
        ├── services/         # Axios API client & Socket.IO singleton
        ├── context/          # AuthContext & ToastContext
        ├── components/       # Navbar, HeroCarousel, MovieCard, SeatMap, TicketModal, etc.
        └── pages/            # Home, Movies, MovieDetail, SeatBooking, Bookings, Auth, Profile, Admin
```

---

## Quick Start Guide

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Mr-Mohit-2006/imovies.git
cd imovies
npm run install:all
```

### 2. Configure Environment Variables

Copy the example environment file for the backend:

```bash
cp server/.env.example server/.env
```

Update `server/.env` with your MongoDB URI and a strong JWT secret:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/imovies
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SEAT_LOCK_MINUTES=5
```

> **Optional Demo Mode (without local MongoDB installed):**  
> Run `npm install --save-dev mongodb-memory-server --prefix server` and set `ALLOW_MEMORY_DB=true` in `server/.env`. When MongoDB is unreachable, the server will start a temporary in-memory MongoDB instance and seed it automatically.

### 3. Seed Sample Data

```bash
npm run seed
```

This creates:
- **8 Movies** (6 *Now Showing* + 2 *Coming Soon*) with custom local poster art
- **3 Theaters** across Mumbai, Bengaluru, and New Delhi
- **Dynamic Showtimes** across the next 5 days with realistic pre-booked seats
- **Demo Accounts**:
  - **User**: `demo@imovies.com` / `Demo@123`
  - **Admin**: `admin@imovies.com` / `Admin@123`

### 4. Run the Application

Start both the Express API (`http://localhost:5000`) and React frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Or run them in separate terminals:

```bash
npm run dev:server
npm run dev:client
```

### 5. Production Build

```bash
npm run build
NODE_ENV=production npm start
```

When `client/dist` exists, Express serves the compiled React frontend and SPA fallback routes directly from port `5000`.

---

## Project Plan: Epics & Tasks (6 Epics · 19 Tasks)

| Epic | Tasks |
| :--- | :--- |
| **1. Project Setup & Architecture** | 1. Initialize monorepo structure (`client/`, `server/`, `docs/`) · 2. Configure Express, CORS, Helmet, Rate Limiting & Mongoose · 3. Set up Vite, React 18, Bootstrap 5 & API proxy |
| **2. Authentication & User Management** | 4. User model with bcrypt password hashing · 5. Register & Login APIs issuing JWTs · 6. Auth middleware & role guard (`user` / `admin`) · 7. Login, Register & Profile UI |
| **3. Movie Catalog & Discovery** | 8. Movie & Theater schemas + database seeder · 9. Search, filter & sort REST APIs · 10. Home hero carousel, Movies catalog & Movie Detail UI |
| **4. Showtimes & Real-Time Seat Tracking** | 11. Showtime schema & city/date query APIs · 12. Socket.IO room manager & timed seat locks · 13. Interactive tiered seat map UI with live countdown |
| **5. Booking & Ticket Management** | 14. Atomic reservation API with server-side pricing · 15. Booking cancellation API releasing seats in real time · 16. My Bookings page & printable digital M-ticket modal |
| **6. Admin Panel, Docs & Deployment** | 17. Admin analytics & catalog/showtime management APIs + UI · 18. Complete README, Architecture & API documentation · 19. End-to-end verification & GitHub push |

---

## Additional Documentation

- [REST API & Socket.IO Reference (Postman Guide)](./docs/API.md)
- [Technical Architecture & Database Design](./docs/ARCHITECTURE.md)

---

## License

MIT License. Built for educational and portfolio demonstration purposes.

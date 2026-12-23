# IMovies Technical Architecture

## 1. High-Level Client–Server Architecture

```mermaid
flowchart LR
  subgraph Client["React.js + Bootstrap 5 Client (Vite)"]
    UI["Pages & Components\n(Home, Movies, Detail, SeatMap, Admin)"]
    CTX["AuthContext & ToastContext"]
    AX["Axios REST Client\n(JWT Interceptor)"]
    SC["Socket.IO Client"]
  end

  subgraph Server["Node.js + Express.js Server"]
    API["Express REST API\n(/api/auth, /movies, /theaters, /showtimes, /bookings, /admin)"]
    MW["Security & Auth Middleware\n(Helmet, CORS, Rate Limit, JWT)"]
    WS["Socket.IO Real-Time Engine\n(Room Broadcasts & Timed Seat Locks)"]
    DBLayer["Mongoose ODM"]
  end

  DB[("MongoDB\n(Users, Movies, Theaters, Showtimes, Bookings)")]

  UI --> CTX
  UI --> AX
  UI --> SC
  AX -- "HTTP / JSON + Bearer JWT" --> MW --> API --> DBLayer --> DB
  SC <-- "WebSocket (join, lock, unlock, updated)" --> WS
  API -- "Broadcast booking/cancel changes" --> WS
```

---

## 2. Real-Time Seat Reservation Sequence

```mermaid
sequenceDiagram
  participant A as Viewer A (Browser)
  participant B as Viewer B (Browser)
  participant S as Express + Socket.IO
  participant M as MongoDB

  A->>S: join:showtime(showtimeId)
  B->>S: join:showtime(showtimeId)
  S-->>A: seats:state(booked, locked)
  S-->>B: seats:state(booked, locked)

  A->>S: seat:lock("E5") [JWT verified]
  S-->>A: ack { ok: true, expiresAt }
  S-->>B: seats:updated (E5 shown as Held)

  A->>S: POST /api/bookings { showtimeId, seats: ["E5"] }
  S->>M: findOneAndUpdate({ _id, bookedSeats: { $nin: ["E5"] } }, { $addToSet })
  M-->>S: Updated Showtime
  S->>M: Booking.create(...)
  S-->>A: 201 Confirmed M-Ticket
  S-->>B: seats:updated (E5 shown as Sold)
```

---

## 3. MongoDB Data Models

### `User`
- `name`, `email` (unique, lowercase), `password` (bcrypt hashed, `select: false`)
- `phone`, `preferredCity`, `role` (`user` | `admin`)

### `Movie`
- `title`, `slug` (unique), `tagline`, `description`, `genres[]`, `language`
- `durationMins`, `rating`, `votesCount`, `ageRating`, `releaseDate`
- `posterUrl`, `backdropUrl`, `trailerUrl`, `director`, `cast[]`, `formats[]`
- `status` (`now_showing` | `coming_soon`), `featured`

### `Theater`
- `name`, `city`, `address`, `amenities[]`
- `screens[]` (`name`, `format`, `rows`, `cols`)

### `Showtime`
- `movie` (ObjectId → `Movie`), `theater` (ObjectId → `Theater`)
- `screenName`, `format`, `language`, `date` (`YYYY-MM-DD`), `time` (`HH:mm`), `startTime`
- `rows`, `cols`, `tierPricing` (`silver`, `gold`, `vip`)
- `bookedSeats[]` (string identifiers, e.g., `["D5", "D6"]`)

### `Booking`
- `bookingCode` (unique, e.g., `IMV-8F2K9P`)
- `user`, `showtime`, `movie`, `theater` (ObjectId refs)
- Denormalized snapshot: `screenName`, `format`, `language`, `showDate`, `showTime`
- `seats[]` (`seatId`, `tier`, `price`)
- `subtotal`, `convenienceFee`, `totalAmount`
- `paymentMethod` (`upi` | `card` | `wallet`), `paymentStatus` (`paid` | `refunded`), `status` (`confirmed` | `cancelled`)

---

## 4. Security & Reliability Highlights

- **JWT Authentication**: Tokens are signed with `JWT_SECRET` and validated on protected REST routes and Socket.IO seat-lock actions.
- **Password Security**: `bcryptjs` salted hashing via a Mongoose pre-save hook; password fields are excluded by default (`select: false`).
- **Rate Limiting**: Authentication endpoints (`/api/auth/*`) are throttled using `express-rate-limit`.
- **Server-Authoritative Pricing**: Ticket subtotals, convenience fees, and totals are always computed on the backend from the database's `tierPricing`—never trusted from client payloads.
- **Atomic Double-Booking Guard**: Conditional MongoDB `$nin` + `$addToSet` ensures two concurrent checkouts cannot reserve the same seat. If booking document creation fails afterward, the seat reservation is rolled back automatically.
- **Automatic Lock Cleanup**: Expired temporary seat holds are swept every 5 seconds and disconnected sockets release their held seats immediately.

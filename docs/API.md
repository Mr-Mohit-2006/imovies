# IMovies API & Real-Time Events Reference

Base URL (local development): `http://localhost:5000/api`

All protected endpoints require the HTTP header:

```http
Authorization: Bearer <JWT_TOKEN>
```

---

## 1. Health Check

### `GET /api/health`
Returns API status and database connectivity state.

```json
{
  "success": true,
  "service": "IMovies API",
  "status": "ok",
  "database": "connected",
  "timestamp": "2026-12-23T14:30:00.000Z"
}
```

---

## 2. Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new customer account & return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate credentials & return JWT |
| `GET` | `/api/auth/me` | JWT | Get signed-in user profile & booking stats |
| `PUT` | `/api/auth/me` | JWT | Update name, phone, or preferred city |

### Example: Login Request
```json
POST /api/auth/login
{
  "email": "demo@imovies.com",
  "password": "Demo@123"
}
```

---

## 3. Movies (`/api/movies`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/movies` | Public | List movies with optional query filters |
| `GET` | `/api/movies/:idOrSlug` | Public | Movie details + upcoming available showtime dates |
| `POST` | `/api/movies` | Admin JWT | Create a new movie entry |
| `PUT` | `/api/movies/:id` | Admin JWT | Update movie fields |
| `DELETE` | `/api/movies/:id` | Admin JWT | Delete a movie and its associated showtimes |

**Query parameters for `GET /api/movies`:**
- `search` — Matches title, tagline, genres, director, or language
- `status` — `now_showing` | `coming_soon`
- `genre` — e.g. `Action`, `Sci-Fi`, `Drama`
- `language` — e.g. `English`, `Hindi`
- `featured` — `true`
- `sort` — `featured` | `rating` | `newest` | `title`

---

## 4. Theaters (`/api/theaters`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/theaters?city=Mumbai` | Public | List theaters and available city facets |
| `POST` | `/api/theaters` | Admin JWT | Add a new theater |

---

## 5. Showtimes (`/api/showtimes`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/showtimes?movieId=&city=&date=&theaterId=` | Public | List showtimes with live available/held seat counts |
| `GET` | `/api/showtimes/:id` | Public | Showtime details including `bookedSeats` & `lockedSeats` |
| `POST` | `/api/showtimes` | Admin JWT | Schedule a new showtime |
| `DELETE` | `/api/showtimes/:id` | Admin JWT | Remove a showtime |

---

## 6. Bookings (`/api/bookings`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/bookings` | JWT | Atomically reserve seats & create booking |
| `GET` | `/api/bookings/my` | JWT | List all bookings for the authenticated user |
| `GET` | `/api/bookings/:id` | JWT (Owner/Admin) | Fetch a single booking record |
| `PATCH` | `/api/bookings/:id/cancel` | JWT (Owner/Admin) | Cancel booking, mark refunded & release seats |

### Example: Create Booking Request
```json
POST /api/bookings
{
  "showtimeId": "<SHOWTIME_OBJECT_ID>",
  "seats": ["E3", "E4"],
  "paymentMethod": "upi"
}
```

**Conflict Protection (`409 Conflict`):**  
If any requested seat is already booked in MongoDB or actively held by another user, the endpoint rejects the reservation without modifying the database.

---

## 7. Admin (`/api/admin`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Admin JWT | KPI totals (revenue, tickets, movies, showtimes) & recent bookings |
| `GET` | `/api/admin/bookings` | Admin JWT | List latest 100 bookings across all users |

---

## 8. Socket.IO Real-Time Events

Connect with optional JWT authentication:

```js
const socket = io('http://localhost:5000', {
  auth: { token: localStorage.getItem('imovies_token') }
});
```

### Client → Server Events
| Event | Payload | Purpose |
| :--- | :--- | :--- |
| `join:showtime` | `{ showtimeId }` | Subscribe to live seat updates for a showtime |
| `leave:showtime` | `{ showtimeId }` | Unsubscribe & release locks held by this socket |
| `seat:lock` | `{ showtimeId, seatId }` + ack | Hold an available seat for 5 minutes (requires JWT) |
| `seat:unlock` | `{ showtimeId, seatId }` + ack | Release a held seat |
| `seat:unlockAll` | `{ showtimeId }` | Release all seats held by this user in the showtime |

### Server → Client Events
| Event | Payload | Purpose |
| :--- | :--- | :--- |
| `seats:state` | `{ showtimeId, bookedSeats, lockedSeats, lockDurationMs }` | Initial snapshot when joining a showtime room |
| `seats:updated` | `{ showtimeId, bookedSeats, lockedSeats }` | Broadcast after any lock, unlock, expiry, booking, or cancellation |
| `seat:error` | `{ message }` | Emitted if showtime lookup fails |

---

## 9. Postman Quick Test Flow

1. Run `GET http://localhost:5000/api/health` and confirm `database: "connected"`.
2. Call `POST /api/auth/login` with `demo@imovies.com` / `Demo@123`. Copy `token`.
3. Call `GET /api/movies` to inspect the catalog and pick a movie `_id`.
4. Call `GET /api/showtimes?movieId=<MOVIE_ID>` to grab a `showtimeId`.
5. Call `POST /api/bookings` with Bearer `<token>`, `showtimeId`, and `seats: ["B1", "B2"]`.
6. Call `GET /api/bookings/my` to verify your booking, then test `PATCH /api/bookings/:id/cancel` to verify seats are freed.

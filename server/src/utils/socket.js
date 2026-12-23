const { Server } = require('socket.io');
const Showtime = require('../models/Showtime');
const { verifyToken } = require('./generateToken');
const { parseSeatId } = require('./seatPricing');

// showtimeId -> Map<seatId, { userId, userName, socketId, expiresAt }>
const seatLocks = new Map();
let ioInstance = null;

function getLockDurationMs() {
  const mins = Number(process.env.SEAT_LOCK_MINUTES) || 5;
  return mins * 60 * 1000;
}

function getShowtimeLockMap(showtimeId) {
  const key = String(showtimeId);
  if (!seatLocks.has(key)) {
    seatLocks.set(key, new Map());
  }
  return seatLocks.get(key);
}

function cleanupExpiredLocksForShowtime(showtimeId) {
  const key = String(showtimeId);
  const map = seatLocks.get(key);
  if (!map) return false;

  const now = Date.now();
  let changed = false;
  for (const [seatId, lock] of map.entries()) {
    if (lock.expiresAt <= now) {
      map.delete(seatId);
      changed = true;
    }
  }
  if (map.size === 0) {
    seatLocks.delete(key);
  }
  return changed;
}

function getSerializedLocks(showtimeId) {
  cleanupExpiredLocksForShowtime(showtimeId);
  const map = seatLocks.get(String(showtimeId));
  if (!map) return [];

  const result = [];
  for (const [seatId, lock] of map.entries()) {
    result.push({
      seatId,
      userId: lock.userId,
      expiresAt: lock.expiresAt
    });
  }
  return result;
}

function releaseUserSeatLocks(showtimeId, userId, seatIds = null) {
  const key = String(showtimeId);
  const map = seatLocks.get(key);
  if (!map) return false;

  let changed = false;
  const targetSet = seatIds ? new Set(seatIds.map((s) => s.toUpperCase())) : null;

  for (const [seatId, lock] of map.entries()) {
    const matchesUser = !userId || lock.userId === String(userId);
    const matchesSeat = !targetSet || targetSet.has(seatId);
    if (matchesUser && matchesSeat) {
      map.delete(seatId);
      changed = true;
    }
  }
  if (map.size === 0) {
    seatLocks.delete(key);
  }
  return changed;
}

function releaseBookedSeatsFromLocks(showtimeId, seatIds) {
  const key = String(showtimeId);
  const map = seatLocks.get(key);
  if (!map) return;

  for (const seatId of seatIds) {
    map.delete(String(seatId).toUpperCase());
  }
  if (map.size === 0) {
    seatLocks.delete(key);
  }
}

async function broadcastShowtimeState(showtimeId) {
  if (!ioInstance) return;
  try {
    const showtime = await Showtime.findById(showtimeId).select('bookedSeats').lean();
    if (!showtime) return;

    ioInstance.to(`showtime:${showtimeId}`).emit('seats:updated', {
      showtimeId: String(showtimeId),
      bookedSeats: showtime.bookedSeats || [],
      lockedSeats: getSerializedLocks(showtimeId)
    });
  } catch (err) {
    console.error('Failed to broadcast showtime state:', err.message);
  }
}

function isSeatLockedByOther(showtimeId, seatId, userId) {
  cleanupExpiredLocksForShowtime(showtimeId);
  const map = seatLocks.get(String(showtimeId));
  if (!map) return false;

  const lock = map.get(String(seatId).toUpperCase());
  if (!lock) return false;
  return lock.userId !== String(userId);
}

function initSocket(httpServer) {
  const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigin.split(',').map((o) => o.trim()),
      credentials: true
    }
  });

  // Soft JWT auth: anyone can subscribe to live availability, authenticated users can lock seats
  ioInstance.use((socket, next) => {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    if (token) {
      try {
        const decoded = verifyToken(token);
        socket.user = { id: decoded.id, name: decoded.name, role: decoded.role };
      } catch {
        socket.user = null;
      }
    } else {
      socket.user = null;
    }
    next();
  });

  ioInstance.on('connection', (socket) => {
    const joinedShowtimes = new Set();

    socket.on('join:showtime', async ({ showtimeId } = {}) => {
      if (!showtimeId) return;
      const room = `showtime:${showtimeId}`;
      socket.join(room);
      joinedShowtimes.add(String(showtimeId));

      try {
        const showtime = await Showtime.findById(showtimeId).select('bookedSeats').lean();
        if (!showtime) {
          socket.emit('seat:error', { message: 'Showtime not found' });
          return;
        }
        socket.emit('seats:state', {
          showtimeId: String(showtimeId),
          bookedSeats: showtime.bookedSeats || [],
          lockedSeats: getSerializedLocks(showtimeId),
          lockDurationMs: getLockDurationMs()
        });
      } catch {
        socket.emit('seat:error', { message: 'Failed to load seat availability' });
      }
    });

    socket.on('leave:showtime', async ({ showtimeId } = {}) => {
      if (!showtimeId) return;
      const key = String(showtimeId);
      socket.leave(`showtime:${key}`);
      joinedShowtimes.delete(key);

      const map = seatLocks.get(key);
      if (map) {
        let changed = false;
        for (const [seatId, lock] of map.entries()) {
          if (lock.socketId === socket.id) {
            map.delete(seatId);
            changed = true;
          }
        }
        if (map.size === 0) seatLocks.delete(key);
        if (changed) await broadcastShowtimeState(key);
      }
    });

    socket.on('seat:lock', async ({ showtimeId, seatId } = {}, callback) => {
      const ack = typeof callback === 'function' ? callback : () => {};

      if (!socket.user) {
        return ack({ ok: false, code: 'AUTH_REQUIRED', message: 'Please sign in to select seats.' });
      }
      if (!showtimeId || !seatId) {
        return ack({ ok: false, message: 'Invalid seat request.' });
      }

      try {
        const showtime = await Showtime.findById(showtimeId).select('rows cols bookedSeats').lean();
        if (!showtime) {
          return ack({ ok: false, message: 'Showtime not found.' });
        }

        const parsed = parseSeatId(seatId, showtime.rows, showtime.cols);
        if (!parsed) {
          return ack({ ok: false, message: 'Invalid seat identifier.' });
        }

        const normalizedSeat = parsed.seatId;
        if ((showtime.bookedSeats || []).includes(normalizedSeat)) {
          return ack({ ok: false, message: `Seat ${normalizedSeat} is already booked.` });
        }

        cleanupExpiredLocksForShowtime(showtimeId);
        const lockMap = getShowtimeLockMap(showtimeId);
        const existingLock = lockMap.get(normalizedSeat);

        if (existingLock && existingLock.userId !== socket.user.id) {
          return ack({
            ok: false,
            message: `Seat ${normalizedSeat} is currently held by another viewer.`
          });
        }

        // Enforce max 10 seats held per user for this showtime
        let userHeldCount = 0;
        for (const lock of lockMap.values()) {
          if (lock.userId === socket.user.id) userHeldCount += 1;
        }
        if (!existingLock && userHeldCount >= 10) {
          return ack({ ok: false, message: 'You can hold at most 10 seats per booking.' });
        }

        const expiresAt = Date.now() + getLockDurationMs();
        lockMap.set(normalizedSeat, {
          userId: socket.user.id,
          userName: socket.user.name,
          socketId: socket.id,
          expiresAt
        });

        await broadcastShowtimeState(showtimeId);
        return ack({ ok: true, seatId: normalizedSeat, expiresAt });
      } catch (err) {
        return ack({ ok: false, message: err.message || 'Could not lock seat.' });
      }
    });

    socket.on('seat:unlock', async ({ showtimeId, seatId } = {}, callback) => {
      const ack = typeof callback === 'function' ? callback : () => {};
      if (!socket.user || !showtimeId || !seatId) {
        return ack({ ok: false });
      }
      const changed = releaseUserSeatLocks(showtimeId, socket.user.id, [seatId]);
      if (changed) {
        await broadcastShowtimeState(showtimeId);
      }
      return ack({ ok: true });
    });

    socket.on('seat:unlockAll', async ({ showtimeId } = {}) => {
      if (!socket.user || !showtimeId) return;
      const changed = releaseUserSeatLocks(showtimeId, socket.user.id);
      if (changed) {
        await broadcastShowtimeState(showtimeId);
      }
    });

    socket.on('disconnect', async () => {
      for (const showtimeId of joinedShowtimes) {
        const map = seatLocks.get(showtimeId);
        if (!map) continue;
        let changed = false;
        for (const [seatId, lock] of map.entries()) {
          if (lock.socketId === socket.id) {
            map.delete(seatId);
            changed = true;
          }
        }
        if (map.size === 0) seatLocks.delete(showtimeId);
        if (changed) {
          await broadcastShowtimeState(showtimeId);
        }
      }
    });
  });

  // Periodic sweep for expired seat holds
  const sweepTimer = setInterval(async () => {
    const showtimeIds = Array.from(seatLocks.keys());
    for (const id of showtimeIds) {
      const expired = cleanupExpiredLocksForShowtime(id);
      if (expired) {
        await broadcastShowtimeState(id);
      }
    }
  }, 5000);
  if (typeof sweepTimer.unref === 'function') sweepTimer.unref();

  return ioInstance;
}

module.exports = {
  initSocket,
  getSerializedLocks,
  isSeatLockedByOther,
  releaseBookedSeatsFromLocks,
  broadcastShowtimeState
};

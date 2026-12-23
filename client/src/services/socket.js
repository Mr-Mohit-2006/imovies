import { io } from 'socket.io-client';

let socketInstance = null;
let currentToken = null;

export function getSocket(token = null) {
  const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;

  if (socketInstance && currentToken === token) {
    return socketInstance;
  }

  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }

  currentToken = token;
  socketInstance = io(socketUrl, {
    auth: token ? { token } : {},
    transports: ['websocket', 'polling'],
    reconnectionAttempts: 5
  });

  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
    currentToken = null;
  }
}

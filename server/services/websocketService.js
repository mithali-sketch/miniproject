import { WebSocketServer, WebSocket } from 'ws';

let wss = null;

export const initWebSocket = (server) => {
  wss = new WebSocketServer({ server });

  wss.on('connection', (ws, req) => {
    // console.log('[WebSocket] Client connected from:', req.socket.remoteAddress);

    ws.isAlive = true;
    ws.on('pong', () => { ws.isAlive = true; });

    ws.on('message', (message) => {
      try {
        const payload = JSON.parse(message.toString());
        // Handle client keepalives or query requests if needed
      } catch (err) {
        console.warn('[WebSocket] Invalid client message:', err.message);
      }
    });

    ws.on('error', (err) => {
      console.warn('[WebSocket Client Error]:', err.message);
    });
  });

  // Keep-alive heartbeat interval (every 30 seconds)
  const pingInterval = setInterval(() => {
    if (!wss) return;
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) return ws.terminate();
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(pingInterval);
  });

  return wss;
};

/**
 * Broadcast live safety telemetry to all connected dashboard sessions
 */
export const broadcastTelemetry = (data) => {
  if (!wss) return;

  const payload = JSON.stringify({
    type: 'TELEMETRY_UPDATE',
    timestamp: new Date().toISOString(),
    data
  });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
};

/**
 * Broadcast a new safety alert
 */
export const broadcastAlert = (alert) => {
  if (!wss) return;

  const payload = JSON.stringify({
    type: 'NEW_ALERT',
    timestamp: new Date().toISOString(),
    data: alert
  });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
};

import { createServer } from 'http';
import express from 'express';
import WebSocket, { WebSocketServer } from 'ws';
import { parseFilter, evaluate, FilterNode, LogEvent } from '@introductory-assignment/common';
import { onLogEvent, startLogService } from './logService';

interface ClientState {
  filter: FilterNode | null;
}

const app = express();
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer });

const clients = new Map<WebSocket, ClientState>();

wss.on('connection', (ws) => {
  clients.set(ws, { filter: null });

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString()) as { type: string; value?: string };

      if (msg.type === 'filter') {
        const state = clients.get(ws);
        if (!state) return;

        if (!msg.value || msg.value.trim() === '') {
          state.filter = null;
        } else {
          try {
            state.filter = parseFilter(msg.value);
          } catch (err) {
            ws.send(JSON.stringify({
              type: 'error',
              message: `Invalid filter: ${(err as Error).message}`,
            }));
          }
        }
      }
    } catch {
      // Ignore malformed messages
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
  });
});

function broadcast(event: LogEvent): void {
  const payload = JSON.stringify({ type: 'event', data: event });

  for (const [ws, state] of clients) {
    if (ws.readyState !== WebSocket.OPEN) continue;

    if (state.filter === null) {
      ws.send(payload);
    } else {
      try {
        if (evaluate(state.filter, event as unknown as Record<string, unknown>)) {
          ws.send(payload);
        }
      } catch {
        // Filter evaluation error — send the event anyway
        ws.send(payload);
      }
    }
  }
}

export function startServer(port = 3000): void {
  startLogService();
  onLogEvent(broadcast);

  httpServer.listen(port, () => {
    console.log(`Backend listening on http://localhost:${port}`);
  });
}

export { app };

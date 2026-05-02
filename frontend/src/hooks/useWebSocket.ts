import { useEffect, useRef, useCallback } from 'react';
import { LogEvent } from '@introductory-assignment/common';

declare const __WS_URL__: string | undefined;
const WS_URL = (typeof __WS_URL__ !== 'undefined' && __WS_URL__) || 'ws://localhost:3000';

interface UseWebSocketOptions {
  onEvent: (event: LogEvent) => void;
  onError?: (message: string) => void;
  filter: string;
}

export function useWebSocket({ onEvent, onError, filter }: UseWebSocketOptions): void {
  const wsRef = useRef<WebSocket | null>(null);
  const filterRef = useRef(filter);
  filterRef.current = filter;

  const connect = useCallback(() => {
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      // Send initial filter
      if (filterRef.current.trim()) {
        ws.send(JSON.stringify({ type: 'filter', value: filterRef.current }));
      }
    };

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data as string) as
          | { type: 'event'; data: LogEvent }
          | { type: 'error'; message: string };

        if (msg.type === 'event') {
          onEvent(msg.data);
        } else if (msg.type === 'error' && onError) {
          onError(msg.message);
        }
      } catch {
        // ignore parse errors
      }
    };

    ws.onclose = () => {
      // Reconnect after 2s
      setTimeout(connect, 2000);
    };
  }, [onEvent, onError]);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
    };
  }, [connect]);

  // Send filter update when it changes
  useEffect(() => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'filter', value: filter }));
    }
  }, [filter]);
}

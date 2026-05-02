import { LogEvent } from '@introductory-assignment/common';

export type LogEventCallback = (event: LogEvent) => void;

const LOG_SERVICE_URL = process.env.LOG_SERVICE_URL ?? 'http://localhost:3001/logs';
const POLL_INTERVAL_MS = 1000;

let lastTimestamp = 0;
let pollTimer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<LogEventCallback>();

async function poll(): Promise<void> {
  try {
    const url = lastTimestamp
      ? `${LOG_SERVICE_URL}?since=${lastTimestamp}`
      : LOG_SERVICE_URL;

    const response = await fetch(url);
    if (!response.ok) return;

    const data = (await response.json()) as LogEvent | LogEvent[];
    const events = Array.isArray(data) ? data : [data];

    for (const event of events) {
      if (event.timestamp > lastTimestamp) {
        lastTimestamp = event.timestamp;
      }
      for (const cb of listeners) {
        cb(event);
      }
    }
  } catch {
    // Service temporarily unavailable — retry next tick
  }
}

export function startLogService(): void {
  if (pollTimer !== null) return;
  pollTimer = setInterval(() => { void poll(); }, POLL_INTERVAL_MS);
  // Immediate first poll
  void poll();
}

export function stopLogService(): void {
  if (pollTimer !== null) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

export function onLogEvent(cb: LogEventCallback): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

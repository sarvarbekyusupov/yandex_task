import { useState, useCallback } from 'react';
import { LogEvent } from '@introductory-assignment/common';
import { LogList } from './components/LogList';
import { FilterInput } from './components/FilterInput';
import { useWebSocket } from './hooks/useWebSocket';

const MAX_EVENTS = 10000;

export default function App() {
  const [events, setEvents] = useState<LogEvent[]>([]);
  const [filter, setFilter] = useState('');
  const [wsError, setWsError] = useState('');

  const handleEvent = useCallback((event: LogEvent) => {
    setEvents((prev) => {
      const next = [event, ...prev];
      return next.length > MAX_EVENTS ? next.slice(0, MAX_EVENTS) : next;
    });
  }, []);

  const handleWsError = useCallback((msg: string) => {
    setWsError(msg);
    setTimeout(() => setWsError(''), 5000);
  }, []);

  useWebSocket({ onEvent: handleEvent, onError: handleWsError, filter });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', padding: 16 }}>
      <h1 style={{ margin: '0 0 8px', fontSize: 20 }}>Log Viewer</h1>

      <FilterInput onFilterChange={setFilter} />

      {wsError && (
        <div style={{ color: 'red', padding: '4px 0', fontSize: 13 }}>{wsError}</div>
      )}

      <div style={{ flex: 1, border: '1px solid #d9d9d9', borderRadius: 4, overflow: 'hidden' }}>
        {events.length === 0 ? (
          <div style={{ padding: 24, color: '#999', textAlign: 'center' }}>
            Waiting for events…
          </div>
        ) : (
          <LogList events={events} />
        )}
      </div>

      <div style={{ fontSize: 12, color: '#aaa', paddingTop: 4 }}>
        {events.length} events
        {filter && ` · filter: ${filter}`}
      </div>
    </div>
  );
}

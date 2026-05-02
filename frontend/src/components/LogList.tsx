import { useRef, useEffect, useState, useCallback } from 'react';
import { LogEvent } from '@introductory-assignment/common';
import { LogItem } from './LogItem';

const ITEM_HEIGHT = 36; // collapsed row height in px
const BUFFER = 5; // extra rows to render above/below viewport

interface LogListProps {
  events: LogEvent[];
}

export function LogList({ events }: LogListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(600);

  // Track container height via ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setContainerHeight(entry.contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop);
    }
  }, []);

  const totalHeight = events.length * ITEM_HEIGHT;
  const visibleCount = Math.ceil(containerHeight / ITEM_HEIGHT);
  const startIndex = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - BUFFER);
  const endIndex = Math.min(events.length, startIndex + visibleCount + BUFFER * 2);

  const paddingTop = startIndex * ITEM_HEIGHT;
  const paddingBottom = Math.max(0, (events.length - endIndex) * ITEM_HEIGHT);

  const visibleEvents = events.slice(startIndex, endIndex);

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{
        height: '100%',
        overflowY: 'auto',
        position: 'relative',
      }}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ paddingTop, paddingBottom }}>
          {visibleEvents.map((event) => (
            <LogItem key={event.id} event={event} />
          ))}
        </div>
      </div>
    </div>
  );
}

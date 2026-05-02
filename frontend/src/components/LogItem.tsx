import { useState, useCallback, memo } from 'react';
import { LogEvent } from '@introductory-assignment/common';

interface LogItemProps {
  event: LogEvent;
}

const MAX_CHAIN_DEPTH = 30;

function buildParentChain(event: LogEvent): string {
  // Guard against circular references with a visited set and depth limit
  const chain: string[] = [];
  const visited = new Set<string>();
  let current: LogEvent | undefined = event;
  let depth = 0;

  while (current && depth < MAX_CHAIN_DEPTH) {
    const key = current.id;
    if (visited.has(key)) break;
    visited.add(key);

    if (current.nodeName) {
      chain.push(current.nodeName);
    }

    // Move to parent via parentNodeName field on the same event object
    // In practice parent chain is stored as an array on the event
    if (Array.isArray(current.parentChain) && current.parentChain.length > 0) {
      return (current.parentChain as string[]).slice(0, MAX_CHAIN_DEPTH).join(' > ');
    }

    break;
  }

  return chain.join(' > ');
}

const LEVEL_COLORS: Record<string, string> = {
  error: '#ff4d4f',
  warn: '#faad14',
  info: '#1890ff',
  debug: '#52c41a',
};

export const LogItem = memo(function LogItem({ event }: LogItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggle = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const parentChain = buildParentChain(event);
  const levelColor = LEVEL_COLORS[event.level] ?? '#999';

  return (
    <div
      style={{
        borderBottom: '1px solid #e8e8e8',
        padding: '4px 8px',
        fontFamily: 'monospace',
        fontSize: 13,
        lineHeight: '1.5',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={toggle}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '0 4px',
            fontSize: 12,
          }}
          aria-label={isExpanded ? 'Collapse' : 'Expand'}
        >
          {isExpanded ? '▼' : '▶'}
        </button>

        <span style={{ color: levelColor, fontWeight: 600, minWidth: 48 }}>
          {event.level}
        </span>

        <span style={{ color: '#888', minWidth: 100 }}>
          {new Date(event.timestamp).toISOString()}
        </span>

        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {event.message}
        </span>

        {parentChain && (
          <span style={{ color: '#aaa', fontSize: 11, marginLeft: 8 }}>
            {parentChain}
          </span>
        )}
      </div>

      {isExpanded && (
        <pre
          style={{
            margin: '4px 0 4px 28px',
            padding: 8,
            background: '#f5f5f5',
            borderRadius: 4,
            fontSize: 12,
            overflow: 'auto',
            maxHeight: 400,
          }}
        >
          {JSON.stringify(event, null, 2)}
        </pre>
      )}
    </div>
  );
});

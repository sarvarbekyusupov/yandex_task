#!/usr/bin/env node
/**
 * Mock external logging service.
 * Exposes GET /logs?since=<timestamp>
 * Returns new events since that timestamp (or all recent ones if no since param).
 */
const http = require('http');

const LEVELS = ['info', 'warn', 'error', 'debug'];
const EVENT_TYPES = ['click', 'modal_open', 'payment_select', 'payment_submit', 'page_view'];
const NODE_NAMES = ['button', 'form', 'div', 'span', 'a', 'input'];
const PLANS = ['BASE', 'PRO', 'LEGEND'];

let eventId = 1;
const events = [];

function randomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateEvent() {
  const eventType = randomElement(EVENT_TYPES);
  const level = eventType === 'payment_submit' ? randomElement(['info', 'error'])
               : eventType === 'modal_open'    ? 'info'
               : randomElement(LEVELS);

  const nodeName = randomElement(NODE_NAMES);
  const parentChain = [];
  const depth = Math.floor(Math.random() * 4) + 1;
  for (let i = 0; i < depth; i++) parentChain.push(randomElement(NODE_NAMES));

  return {
    id: `evt-${eventId++}`,
    level,
    timestamp: Date.now(),
    message: buildMessage(eventType, level),
    event: { type: eventType },
    nodeName,
    parentChain,
    url: '/payment',
    plan: eventType.includes('payment') ? randomElement(PLANS) : undefined,
    amount: eventType === 'payment_submit' ? Math.floor(Math.random() * 10000) + 100 : undefined,
  };
}

function buildMessage(type, level) {
  switch (type) {
    case 'click':           return 'User clicked element';
    case 'modal_open':      return 'Payment modal opened';
    case 'payment_select':  return `Plan selected: ${randomElement(PLANS)}`;
    case 'payment_submit':  return level === 'error' ? 'Payment failed' : 'Payment initiated';
    case 'page_view':       return 'Page viewed: /payment';
    default:                return 'User event';
  }
}

// Pre-populate with some events
for (let i = 0; i < 20; i++) events.push(generateEvent());

// Generate a new event every ~800ms
setInterval(() => events.push(generateEvent()), 800);

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname !== '/logs') {
    res.writeHead(404);
    res.end();
    return;
  }

  const since = parseInt(url.searchParams.get('since') || '0', 10);
  const result = since > 0
    ? events.filter((e) => e.timestamp > since)
    : events.slice(-20);

  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(result));
});

server.listen(3001, () => {
  console.log('Mock log service running at http://localhost:3001/logs');
});

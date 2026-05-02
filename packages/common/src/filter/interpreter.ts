import { FilterNode } from './types';

function getNestedValue(obj: Record<string, unknown>, path: string[]): unknown {
  let current: unknown = obj;
  for (const key of path) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

function compare(actual: unknown, op: string, expected: string | number): boolean {
  switch (op) {
    case '=':  return actual == expected;
    case '!=': return actual != expected;
    case '>':  return (actual as number) > (expected as number);
    case '<':  return (actual as number) < (expected as number);
    case '>=': return (actual as number) >= (expected as number);
    case '<=': return (actual as number) <= (expected as number);
    default:   return false;
  }
}

export function evaluate(node: FilterNode, event: Record<string, unknown>): boolean {
  if (node.type === 'BinaryOp') {
    if (node.op === 'AND') {
      return evaluate(node.left, event) && evaluate(node.right, event);
    }
    // OR
    return evaluate(node.left, event) || evaluate(node.right, event);
  }

  // Comparison
  const actual = getNestedValue(event, node.field);
  return compare(actual, node.op, node.value);
}

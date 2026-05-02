export type ComparisonOp = '=' | '!=' | '>' | '<' | '>=' | '<=';

export type FilterNode =
  | { type: 'BinaryOp'; op: 'AND' | 'OR'; left: FilterNode; right: FilterNode }
  | { type: 'Comparison'; op: ComparisonOp; field: string[]; value: string | number };

export interface LogEvent {
  id: string;
  level: string;
  timestamp: number;
  message: string;
  event: {
    type: string;
  };
  nodeName?: string;
  parentNodeName?: string;
  url?: string;
  [key: string]: unknown;
}

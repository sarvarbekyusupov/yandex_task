export type TokenType =
  | 'IDENTIFIER'
  | 'STRING'
  | 'NUMBER'
  | 'OP'
  | 'AND'
  | 'OR'
  | 'LPAREN'
  | 'RPAREN'
  | 'DOT'
  | 'EOF';

export interface Token {
  type: TokenType;
  value: string;
}

export function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    // Skip whitespace
    if (/\s/.test(input[i])) {
      i++;
      continue;
    }

    // Two-char operators
    if (i + 1 < input.length) {
      const two = input.slice(i, i + 2);
      if (two === '>=' || two === '<=' || two === '!=') {
        tokens.push({ type: 'OP', value: two });
        i += 2;
        continue;
      }
    }

    // Single-char operators and punctuation
    const ch = input[i];
    if (ch === '=') { tokens.push({ type: 'OP', value: '=' }); i++; continue; }
    if (ch === '>') { tokens.push({ type: 'OP', value: '>' }); i++; continue; }
    if (ch === '<') { tokens.push({ type: 'OP', value: '<' }); i++; continue; }
    if (ch === '(') { tokens.push({ type: 'LPAREN', value: '(' }); i++; continue; }
    if (ch === ')') { tokens.push({ type: 'RPAREN', value: ')' }); i++; continue; }
    if (ch === '.') { tokens.push({ type: 'DOT', value: '.' }); i++; continue; }

    // String literal
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let str = '';
      i++;
      while (i < input.length && input[i] !== quote) {
        if (input[i] === '\\') {
          i++;
          str += input[i] ?? '';
        } else {
          str += input[i];
        }
        i++;
      }
      i++; // closing quote
      tokens.push({ type: 'STRING', value: str });
      continue;
    }

    // Number
    if (/\d/.test(ch) || (ch === '-' && i + 1 < input.length && /\d/.test(input[i + 1]))) {
      let num = '';
      if (ch === '-') { num = '-'; i++; }
      while (i < input.length && /[\d.]/.test(input[i])) {
        num += input[i++];
      }
      tokens.push({ type: 'NUMBER', value: num });
      continue;
    }

    // Identifier or keyword (AND / OR)
    if (/[a-zA-Z_]/.test(ch)) {
      let ident = '';
      while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) {
        ident += input[i++];
      }
      if (ident === 'AND') tokens.push({ type: 'AND', value: 'AND' });
      else if (ident === 'OR') tokens.push({ type: 'OR', value: 'OR' });
      else tokens.push({ type: 'IDENTIFIER', value: ident });
      continue;
    }

    throw new Error(`Unexpected character: ${ch}`);
  }

  tokens.push({ type: 'EOF', value: '' });
  return tokens;
}

import { tokenize, Token, TokenType } from './lexer';
import { FilterNode, ComparisonOp } from './types';

class Parser {
  private tokens: Token[];
  private pos = 0;

  constructor(input: string) {
    this.tokens = tokenize(input);
  }

  private peek(): Token {
    return this.tokens[this.pos];
  }

  private consume(type?: TokenType): Token {
    const tok = this.tokens[this.pos];
    if (type && tok.type !== type) {
      throw new Error(`Expected ${type} but got ${tok.type} ("${tok.value}")`);
    }
    this.pos++;
    return tok;
  }

  parse(): FilterNode {
    const node = this.parseOr();
    this.consume('EOF');
    return node;
  }

  // OR has lower precedence than AND
  private parseOr(): FilterNode {
    let left = this.parseAnd();
    while (this.peek().type === 'OR') {
      this.consume('OR');
      const right = this.parseAnd();
      left = { type: 'BinaryOp', op: 'OR', left, right };
    }
    return left;
  }

  // AND has higher precedence than OR
  private parseAnd(): FilterNode {
    let left = this.parsePrimary();
    while (this.peek().type === 'AND') {
      this.consume('AND');
      const right = this.parsePrimary();
      left = { type: 'BinaryOp', op: 'AND', left, right };
    }
    return left;
  }

  private parsePrimary(): FilterNode {
    // Grouped expression
    if (this.peek().type === 'LPAREN') {
      this.consume('LPAREN');
      const node = this.parseOr();
      this.consume('RPAREN');
      return node;
    }

    // field comparison
    return this.parseComparison();
  }

  private parseComparison(): FilterNode {
    const field = this.parseField();
    const opTok = this.consume('OP');
    const op = opTok.value as ComparisonOp;
    const value = this.parseValue();
    return { type: 'Comparison', op, field, value };
  }

  // field supports dot notation: event.type, parent.parent.nodeName
  private parseField(): string[] {
    const parts: string[] = [];
    parts.push(this.consume('IDENTIFIER').value);
    while (this.peek().type === 'DOT') {
      this.consume('DOT');
      parts.push(this.consume('IDENTIFIER').value);
    }
    return parts;
  }

  private parseValue(): string | number {
    const tok = this.peek();
    if (tok.type === 'STRING') {
      this.pos++;
      return tok.value;
    }
    if (tok.type === 'NUMBER') {
      this.pos++;
      return parseFloat(tok.value);
    }
    throw new Error(`Expected value (string or number) but got ${tok.type} ("${tok.value}")`);
  }
}

export function parseFilter(input: string): FilterNode {
  return new Parser(input).parse();
}

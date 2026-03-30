import {
  MessageAst,
  MessageParser,
  Node,
  ParseResult,
} from './types';
import {
  boldNode,
  emojiNode,
  italicNode,
  mentionNode,
  messageNode,
  textNode,
  urlNode,
} from './ast';

const URL_PATTERN = /^https:\/\/[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?:\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=-]*)?/;
const MENTION_PATTERN = /^@[A-Za-z0-9_][A-Za-z0-9_.-]*/;
const EMOJI_PATTERN = /^:([A-Za-z0-9_+-]+):/;

class HandwrittenParser implements MessageParser {
  readonly name = 'handwritten' as const;

  parse(input: string): ParseResult {
    return {
      ast: this.parseMessage(input),
      warnings: [],
    };
  }

  private parseMessage(input: string): MessageAst {
    return messageNode(this.parseInline(input));
  }

  // Recursive parsing is limited to nested bold/italic content. The explicit
  // cursor-based implementation keeps control flow easy to inspect and profile.
  private parseInline(input: string): Node[] {
    const children: Node[] = [];
    let index = 0;

    while (index < input.length) {
      const urlMatch = input.slice(index).match(URL_PATTERN);
      if (urlMatch) {
        children.push(urlNode(urlMatch[0]));
        index += urlMatch[0].length;
        continue;
      }

      const mentionMatch = input.slice(index).match(MENTION_PATTERN);
      if (mentionMatch) {
        children.push(mentionNode(mentionMatch[0].slice(1)));
        index += mentionMatch[0].length;
        continue;
      }

      const emojiMatch = input.slice(index).match(EMOJI_PATTERN);
      if (emojiMatch) {
        children.push(emojiNode(emojiMatch[1]));
        index += emojiMatch[0].length;
        continue;
      }

      const current = input[index];

      if (current === '*') {
        const end = input.indexOf('*', index + 1);
        if (end > index + 1) {
          const inner = input.slice(index + 1, end);
          children.push(boldNode(this.parseInline(inner)));
          index = end + 1;
          continue;
        }
      }

      if (current === '_') {
        const end = input.indexOf('_', index + 1);
        if (end > index + 1) {
          const inner = input.slice(index + 1, end);
          children.push(italicNode(this.parseInline(inner)));
          index = end + 1;
          continue;
        }
      }

      const nextSpecial = this.findNextSpecialIndex(input, index + 1);
      const textEnd = nextSpecial === -1 ? input.length : nextSpecial;
      children.push(textNode(input.slice(index, textEnd)));
      index = textEnd;
    }

    return children;
  }

  private findNextSpecialIndex(input: string, fromIndex: number): number {
    for (let index = fromIndex; index < input.length; index += 1) {
      const char = input[index];
      if (char === '*' || char === '_' || char === '@' || char === ':' || char === 'h') {
        return index;
      }
    }

    return -1;
  }
}

export const createHandwrittenParser = (): MessageParser => new HandwrittenParser();

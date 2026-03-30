import peggy from 'peggy';
import {
  boldNode,
  emojiNode,
  italicNode,
  mentionNode,
  messageNode,
  textNode,
  urlNode,
} from './ast';
import { MessageParser, Node, ParseResult } from './types';

type PeggyGeneratedParser = {
  parse(
    input: string,
    options?: {
      startRule?: 'Message' | 'InlineSequence';
      parseInline?: (value: string) => Node[];
    }
  ): ReturnType<typeof messageNode> | Node[];
};

// This reduced Peggy grammar intentionally mirrors the same syntax subset and
// malformed-input fallback policy as the handwritten and Chevrotain PoCs.
// Invalid constructs should degrade to plain text instead of throwing.
const peggyParser = peggy.generate(
  `
{
  const URL_PATTERN = /^https:\\/\\/[A-Za-z0-9.-]+\\.[A-Za-z]{2,}(?:\\/[^\\t\\r\\n ]*)?/;
  const MENTION_PATTERN = /^@[A-Za-z0-9_][A-Za-z0-9_.-]*/;
  const EMOJI_PATTERN = /^:([A-Za-z0-9_+\\-]+):/;

  const normalizeChildren = (children) => {
    const normalized = [];

    for (const child of children) {
      if (child.type === 'text' && child.value.length === 0) {
        continue;
      }

      const previous = normalized[normalized.length - 1];
      if (child.type === 'text' && previous && previous.type === 'text') {
        previous.value += child.value;
        continue;
      }

      normalized.push(child);
    }

    return normalized;
  };

  const textNode = (value) => ({ type: 'text', value });
  const boldNode = (children) => ({ type: 'bold', children: normalizeChildren(children) });
  const italicNode = (children) => ({ type: 'italic', children: normalizeChildren(children) });
  const mentionNode = (value) => ({ type: 'mention', value });
  const urlNode = (value) => ({ type: 'url', value });
  const emojiNode = (value) => ({ type: 'emoji', value });
  const messageNode = (children) => ({ type: 'message', children: normalizeChildren(children) });

}

Message
  = parts:InlineSequence { return messageNode(parts); }

InlineSequence
  = parts:Part* { return normalizeChildren(parts); }

Part
  = Url
  / Mention
  / Emoji
  / Bold
  / Italic
  / Text

Bold
  = "*" inner:$((!"*" .)+) "*" { return boldNode(options.parseInline(inner)); }

Italic
  = "_" inner:$((!"_" .)+) "_" { return italicNode(options.parseInline(inner)); }

Mention
  = &{ return MENTION_PATTERN.test(input.slice(location().start.offset)); }
    "@" first:[A-Za-z0-9_] rest:[A-Za-z0-9_.-]* {
      return mentionNode(first + rest.join(""));
    }

Emoji
  = &{ return EMOJI_PATTERN.test(input.slice(location().start.offset)); }
    ":" name:[A-Za-z0-9_+\\-]+ ":" {
      return emojiNode(name.join(""));
    }

Url
  = &{ return URL_PATTERN.test(input.slice(location().start.offset)); }
    value:$("https://" [^\\t\\r\\n ]+) {
      return urlNode(value);
    }

Text
  = value:$((!SpecialStart .)+) { return textNode(value); }
  / value:$SpecialStart { return textNode(value); }

SpecialStart
  = "https://"
  / "@"
  / ":"
  / "*"
  / "_"
`,
  {
    output: 'parser',
    allowedStartRules: ['Message', 'InlineSequence'],
  }
) as PeggyGeneratedParser;

export const createPeggyParser = (): MessageParser => ({
  name: 'peggy',
  parse(input: string): ParseResult {
    const parseInline = (value: string) =>
      peggyParser.parse(value, {
        startRule: 'InlineSequence',
        parseInline,
      }) as unknown as Node[];

    try {
      return {
        ast: peggyParser.parse(input, { parseInline }) as ReturnType<typeof messageNode>,
        warnings: [],
      };
    } catch {
      // The grammar is written to fall back to text for malformed inputs, but
      // keep a final defensive fallback so benchmark runs do not explode.
      return {
        ast: messageNode([textNode(input)]),
        warnings: ['Peggy parser fell back to plain text after an unexpected parse error.'],
      };
    }
  },
});

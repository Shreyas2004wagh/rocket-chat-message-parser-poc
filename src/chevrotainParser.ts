import {
  EmbeddedActionsParser,
} from 'chevrotain';
import { MessageParser, Node, ParseResult } from './types';
import { ALL_TOKENS, BoldToken, EmojiToken, ItalicToken, MentionToken, TextToken, UrlToken, messageLexer } from './chevrotainLexer';
import {
  boldNode,
  emojiNode,
  italicNode,
  mentionNode,
  messageNode,
  textNode,
  urlNode,
} from './ast';

import { createHandwrittenParser } from './handwrittenParser';

type Fragment =
  | { kind: 'text'; image: string }
  | { kind: 'mention'; image: string }
  | { kind: 'url'; image: string }
  | { kind: 'emoji'; image: string }
  | { kind: 'bold'; image: string }
  | { kind: 'italic'; image: string };

class MessageSubsetParser extends EmbeddedActionsParser {
  constructor() {
    super(ALL_TOKENS, {
      recoveryEnabled: true,
    });

    this.performSelfAnalysis();
  }

  public message = this.RULE('message', () => {
    const fragments: Fragment[] = [];

    this.MANY(() => {
      fragments.push(this.SUBRULE(this.inline));
    });

    return fragments;
  });

  public inline = this.RULE('inline', () =>
    this.OR<Fragment>([
      {
        ALT: () => {
          const token = this.CONSUME(BoldToken);
          return { kind: 'bold', image: token.image };
        },
      },
      {
        ALT: () => {
          const token = this.CONSUME(ItalicToken);
          return { kind: 'italic', image: token.image };
        },
      },
      {
        ALT: () => {
          const token = this.CONSUME(UrlToken);
          return { kind: 'url', image: token.image };
        },
      },
      {
        ALT: () => {
          const token = this.CONSUME(MentionToken);
          return { kind: 'mention', image: token.image };
        },
      },
      {
        ALT: () => {
          const token = this.CONSUME(EmojiToken);
          return { kind: 'emoji', image: token.image };
        },
      },
      {
        ALT: () => {
          const token = this.CONSUME(TextToken);
          return { kind: 'text', image: token.image };
        },
      },
    ])
  );
}

const parserInstance = new MessageSubsetParser();
const innerHandwritten = createHandwrittenParser();

const toAstNode = (fragment: Fragment): Node => {
  switch (fragment.kind) {
    case 'text':
      return textNode(fragment.image);
    case 'mention':
      return mentionNode(fragment.image.slice(1));
    case 'url':
      return urlNode(fragment.image);
    case 'emoji':
      return emojiNode(fragment.image.slice(1, -1));
    case 'bold': {
      const inner = fragment.image.slice(1, -1);
      return boldNode(innerHandwritten.parse(inner).ast.children);
    }
    case 'italic': {
      const inner = fragment.image.slice(1, -1);
      return italicNode(innerHandwritten.parse(inner).ast.children);
    }
  }
};

class ChevrotainMessageParser implements MessageParser {
  readonly name = 'chevrotain' as const;

  // Syntax is expressed in Chevrotain's internal DSL. Semantics stay in a
  // separate AST-building function so the parser rules remain declarative.
  parse(input: string): ParseResult {
    const lexResult = messageLexer.tokenize(input);
    parserInstance.input = lexResult.tokens;
    const fragments = parserInstance.message();

    const warnings = [
      ...lexResult.errors.map((error) => error.message),
      ...parserInstance.errors.map((error) => error.message),
    ];

    return {
      ast: messageNode(fragments.map(toAstNode)),
      warnings,
    };
  }
}

export const createChevrotainParser = (): MessageParser => new ChevrotainMessageParser();

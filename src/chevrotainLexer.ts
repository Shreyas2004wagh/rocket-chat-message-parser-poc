import { createToken, Lexer } from 'chevrotain';

const ASCII_START_HINTS = Array.from({ length: 128 }, (_, code) => code);

// Tokens are ordered from most specific to least specific. A final catch-all
// text token guarantees that malformed input falls back to plain text.
export const UrlToken = createToken({
  name: 'UrlToken',
  pattern: /https:\/\/[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?:\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=-]*)?/
});

export const MentionToken = createToken({
  name: 'MentionToken',
  pattern: /@[A-Za-z0-9_][A-Za-z0-9_.-]*/,
});

export const EmojiToken = createToken({
  name: 'EmojiToken',
  pattern: /:[A-Za-z0-9_+-]+:/,
});

export const BoldToken = createToken({
  name: 'BoldToken',
  pattern: /\*[^*\r\n]+\*/,
  line_breaks: false,
});

export const ItalicToken = createToken({
  name: 'ItalicToken',
  pattern: /_[^_\r\n]+_/
});

export const TextToken = createToken({
  name: 'TextToken',
  pattern: /[\s\S]/,
  line_breaks: true,
  start_chars_hint: ASCII_START_HINTS,
});

export const ALL_TOKENS = [
  UrlToken,
  MentionToken,
  EmojiToken,
  BoldToken,
  ItalicToken,
  TextToken,
];

export const messageLexer = new Lexer(ALL_TOKENS, {
  positionTracking: 'onlyOffset',
});

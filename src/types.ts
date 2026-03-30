export type TextNode = {
  type: 'text';
  value: string;
};

export type BoldNode = {
  type: 'bold';
  children: Node[];
};

export type ItalicNode = {
  type: 'italic';
  children: Node[];
};

export type MentionNode = {
  type: 'mention';
  value: string;
};

export type UrlNode = {
  type: 'url';
  value: string;
};

export type EmojiNode = {
  type: 'emoji';
  value: string;
};

export type Node =
  | TextNode
  | BoldNode
  | ItalicNode
  | MentionNode
  | UrlNode
  | EmojiNode;

export type MessageAst = {
  type: 'message';
  children: Node[];
};

export type ParserName = 'handwritten' | 'chevrotain' | 'peggy';

export type DatasetGroupName = 'short' | 'medium' | 'long' | 'malformed';

export type DatasetGroup = {
  name: DatasetGroupName;
  description: string;
  iterationCount: number;
  messages: string[];
};

export type ParseResult = {
  ast: MessageAst;
  warnings: string[];
};

export type AstMismatch = {
  input: string;
  group: DatasetGroupName;
  parserA: ParserName;
  parserB: ParserName;
  path: string;
  message: string;
  left?: unknown;
  right?: unknown;
};

export interface MessageParser {
  readonly name: ParserName;
  parse(input: string): ParseResult;
}

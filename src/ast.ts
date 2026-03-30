import { MessageAst, Node } from './types';

export const textNode = (value: string): Node => ({ type: 'text', value });

export const boldNode = (children: Node[]): Node => ({
  type: 'bold',
  children: normalizeChildren(children),
});

export const italicNode = (children: Node[]): Node => ({
  type: 'italic',
  children: normalizeChildren(children),
});

export const mentionNode = (value: string): Node => ({ type: 'mention', value });

export const urlNode = (value: string): Node => ({ type: 'url', value });

export const emojiNode = (value: string): Node => ({ type: 'emoji', value });

export const messageNode = (children: Node[]): MessageAst => ({
  type: 'message',
  children: normalizeChildren(children),
});

export const normalizeChildren = (children: Node[]): Node[] => {
  const normalized: Node[] = [];

  for (const child of children) {
    if (child.type === 'text' && child.value.length === 0) {
      continue;
    }

    const previous = normalized[normalized.length - 1];
    if (child.type === 'text' && previous?.type === 'text') {
      previous.value += child.value;
      continue;
    }

    normalized.push(child);
  }

  return normalized;
};

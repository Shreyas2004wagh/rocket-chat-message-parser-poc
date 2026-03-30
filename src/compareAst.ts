import { AstMismatch, MessageAst, Node, ParserName } from './types';
import { DATASET_GROUPS } from './dataset';
import { createChevrotainParser } from './chevrotainParser';
import { createHandwrittenParser } from './handwrittenParser';
import { createPeggyParser } from './peggyParser';

const compareNode = (
  left: Node,
  right: Node,
  path: string,
  parserA: ParserName,
  parserB: ParserName,
  input: string,
  group: AstMismatch['group']
): AstMismatch | null => {
  if (left.type !== right.type) {
    return {
      input,
      group,
      parserA,
      parserB,
      path,
      message: 'Node type mismatch',
      left,
      right,
    };
  }

  switch (left.type) {
    case 'text':
    case 'mention':
    case 'url':
    case 'emoji':
      if (left.value !== (right as typeof left).value) {
        return {
          input,
          group,
          parserA,
          parserB,
          path,
          message: 'Leaf value mismatch',
          left,
          right,
        };
      }
      return null;
    case 'bold':
    case 'italic': {
      const rightChildren = (right as typeof left).children;
      if (left.children.length !== rightChildren.length) {
        return {
          input,
          group,
          parserA,
          parserB,
          path,
          message: 'Child count mismatch',
          left: left.children.length,
          right: rightChildren.length,
        };
      }

      for (let index = 0; index < left.children.length; index += 1) {
        const mismatch = compareNode(
          left.children[index],
          rightChildren[index],
          `${path}.children[${index}]`,
          parserA,
          parserB,
          input,
          group
        );
        if (mismatch) {
          return mismatch;
        }
      }
      return null;
    }
    default:
      return null;
  }
};

export const compareAst = (
  left: MessageAst,
  right: MessageAst,
  parserA: ParserName,
  parserB: ParserName,
  input: string,
  group: AstMismatch['group']
): AstMismatch | null => {
  if (left.type !== right.type) {
    return {
      input,
      group,
      parserA,
      parserB,
      path: 'root.type',
      message: 'Message root type mismatch',
      left: left.type,
      right: right.type,
    };
  }

  if (left.children.length !== right.children.length) {
    return {
      input,
      group,
      parserA,
      parserB,
      path: 'root.children',
      message: 'Message child count mismatch',
      left: left.children.length,
      right: right.children.length,
    };
  }

  for (let index = 0; index < left.children.length; index += 1) {
    const mismatch = compareNode(
      left.children[index],
      right.children[index],
      `root.children[${index}]`,
      parserA,
      parserB,
      input,
      group
    );
    if (mismatch) {
      return mismatch;
    }
  }

  return null;
};

const formatMismatch = (mismatch: AstMismatch): string => {
  const left = mismatch.left === undefined ? '' : `\n  left : ${JSON.stringify(mismatch.left)}`;
  const right = mismatch.right === undefined ? '' : `\n  right: ${JSON.stringify(mismatch.right)}`;

  return [
    `Mismatch in ${mismatch.group} dataset`,
    `  input : ${mismatch.input}`,
    `  path  : ${mismatch.path}`,
    `  issue : ${mismatch.message}`,
    left,
    right,
  ].join('\n');
};

const runCli = (): void => {
  const handwritten = createHandwrittenParser();
  const chevrotain = createChevrotainParser();
  const peggy = createPeggyParser();
  const mismatches: AstMismatch[] = [];

  for (const group of DATASET_GROUPS) {
    for (const input of group.messages) {
      const baseline = handwritten.parse(input).ast;
      const candidates = [chevrotain, peggy];

      for (const candidate of candidates) {
        const mismatch = compareAst(
          baseline,
          candidate.parse(input).ast,
          handwritten.name,
          candidate.name,
          input,
          group.name
        );
        if (mismatch) {
          mismatches.push(mismatch);
        }
      }
    }
  }

  console.log('=== AST Correctness Comparison ===');
  console.log(`Datasets checked : ${DATASET_GROUPS.length}`);
  console.log(`Messages checked : ${DATASET_GROUPS.reduce((count, group) => count + group.messages.length, 0)}`);
  console.log(`Mismatches found: ${mismatches.length}`);

  if (mismatches.length > 0) {
    console.log('');
    for (const mismatch of mismatches.slice(0, 10)) {
      console.log(formatMismatch(mismatch));
      console.log('');
    }
    if (mismatches.length > 10) {
      console.log(`... ${mismatches.length - 10} more mismatches not shown`);
    }
    process.exitCode = 1;
    return;
  }

  console.log('Status          : PASS');
};

if (require.main === module) {
  runCli();
}

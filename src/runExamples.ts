import { createChevrotainParser } from './chevrotainParser';
import { compareAst } from './compareAst';
import { DATASET_GROUPS } from './dataset';
import { createHandwrittenParser } from './handwrittenParser';

const handwritten = createHandwrittenParser();
const chevrotain = createChevrotainParser();

console.log('=== Example Parser Outputs ===');
console.log('');

for (const group of DATASET_GROUPS) {
  console.log(`--- ${group.name.toUpperCase()} ---`);
  for (const input of group.messages.slice(0, 2)) {
    const handwrittenResult = handwritten.parse(input);
    const chevrotainResult = chevrotain.parse(input);
    const mismatch = compareAst(
      handwrittenResult.ast,
      chevrotainResult.ast,
      handwritten.name,
      chevrotain.name,
      input,
      group.name
    );

    console.log(`Input: ${input}`);
    console.log(`Handwritten AST: ${JSON.stringify(handwrittenResult.ast, null, 2)}`);
    console.log(`Chevrotain AST: ${JSON.stringify(chevrotainResult.ast, null, 2)}`);
    console.log(`Parity: ${mismatch ? 'FAIL' : 'PASS'}`);
    if (mismatch) {
      console.log(`Mismatch detail: ${mismatch.message} at ${mismatch.path}`);
    }
    console.log('');
  }
}

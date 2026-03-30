import { createChevrotainParser } from './chevrotainParser';
import { compareAst } from './compareAst';
import { DATASET_GROUPS } from './dataset';
import { createHandwrittenParser } from './handwrittenParser';
import { createPeggyParser } from './peggyParser';

const handwritten = createHandwrittenParser();
const chevrotain = createChevrotainParser();
const peggy = createPeggyParser();

console.log('=== Example Parser Outputs ===');
console.log('');

for (const group of DATASET_GROUPS) {
  console.log(`--- ${group.name.toUpperCase()} ---`);
  for (const input of group.messages.slice(0, 2)) {
    const handwrittenResult = handwritten.parse(input);
    const chevrotainResult = chevrotain.parse(input);
    const peggyResult = peggy.parse(input);
    const chevrotainMismatch = compareAst(
      handwrittenResult.ast,
      chevrotainResult.ast,
      handwritten.name,
      chevrotain.name,
      input,
      group.name
    );
    const peggyMismatch = compareAst(
      handwrittenResult.ast,
      peggyResult.ast,
      handwritten.name,
      peggy.name,
      input,
      group.name
    );

    console.log(`Input: ${input}`);
    console.log(`Handwritten AST: ${JSON.stringify(handwrittenResult.ast, null, 2)}`);
    console.log(`Chevrotain AST: ${JSON.stringify(chevrotainResult.ast, null, 2)}`);
    console.log(`Peggy AST: ${JSON.stringify(peggyResult.ast, null, 2)}`);
    console.log(
      `Parity: ${!chevrotainMismatch && !peggyMismatch ? 'PASS' : 'FAIL'}`
    );
    if (chevrotainMismatch) {
      console.log(`Chevrotain mismatch: ${chevrotainMismatch.message} at ${chevrotainMismatch.path}`);
    }
    if (peggyMismatch) {
      console.log(`Peggy mismatch: ${peggyMismatch.message} at ${peggyMismatch.path}`);
    }
    console.log('');
  }
}

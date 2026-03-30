import { performance } from 'node:perf_hooks';
import { createChevrotainParser } from './chevrotainParser';
import { compareAst } from './compareAst';
import { DATASET_GROUPS } from './dataset';
import { createHandwrittenParser } from './handwrittenParser';
import { createPeggyParser } from './peggyParser';
import { DatasetGroup, MessageParser, ParserName } from './types';

const pad = (value: string | number, width: number): string =>
  String(value).padEnd(width, ' ');

const formatMs = (value: number): string => value.toFixed(2);
const formatUs = (value: number): string => (value * 1000).toFixed(2);
const formatOps = (value: number): string => value.toFixed(0);

const runCorrectnessCheck = (parsers: MessageParser[]): boolean => {
  const [baseline, ...candidates] = parsers;
  let mismatchCount = 0;

  console.log('=== Correctness Summary ===');

  for (const group of DATASET_GROUPS) {
    let groupMismatchCount = 0;

    for (const input of group.messages) {
      const left = baseline.parse(input).ast;

      for (const candidate of candidates) {
        const mismatch = compareAst(
          left,
          candidate.parse(input).ast,
          baseline.name,
          candidate.name,
          input,
          group.name
        );

        if (mismatch) {
          mismatchCount += 1;
          groupMismatchCount += 1;
        }
      }
    }

    console.log(
      `${pad(group.name, 10)} ${pad(group.messages.length, 8)} messages ${pad(groupMismatchCount === 0 ? 'PASS' : `FAIL (${groupMismatchCount})`, 14)}`
    );
  }

  console.log('');
  return mismatchCount === 0;
};

const benchmarkGroup = (
  parser: MessageParser,
  group: DatasetGroup
): { totalMs: number; avgMs: number; opsPerSec: number; operations: number } => {
  const operations = group.messages.length * group.iterationCount;

  const started = performance.now();
  for (let iteration = 0; iteration < group.iterationCount; iteration += 1) {
    for (const input of group.messages) {
      parser.parse(input);
    }
  }
  const ended = performance.now();

  const totalMs = ended - started;
  const avgMs = totalMs / operations;
  const opsPerSec = operations / (totalMs / 1000);

  return { totalMs, avgMs, opsPerSec, operations };
};

const printGroupBenchmark = (group: DatasetGroup, parsers: MessageParser[]): void => {
  console.log(`=== Benchmark: ${group.name.toUpperCase()} ===`);
  console.log(group.description);
  console.log(`Inputs: ${group.messages.length}  Iterations per input: ${group.iterationCount}`);
  console.log('');
  console.log(
    `${pad('Parser', 14)}${pad('Total ms', 14)}${pad('Avg us/parse', 16)}${pad('Ops/sec', 14)}${pad('Operations', 14)}`
  );
  console.log('-'.repeat(72));

  for (const parser of parsers) {
    const result = benchmarkGroup(parser, group);
    console.log(
      `${pad(parser.name, 14)}${pad(formatMs(result.totalMs), 14)}${pad(formatUs(result.avgMs), 16)}${pad(formatOps(result.opsPerSec), 14)}${pad(result.operations, 14)}`
    );
  }

  console.log('');
};

const printOverallSummary = (parsers: MessageParser[]): void => {
  console.log('=== Overall Totals ===');
  console.log(
    `${pad('Parser', 14)}${pad('Total ms', 14)}${pad('Avg us/parse', 16)}${pad('Ops/sec', 14)}${pad('Operations', 14)}`
  );
  console.log('-'.repeat(72));

  for (const parser of parsers) {
    let totalMs = 0;
    let operations = 0;

    for (const group of DATASET_GROUPS) {
      const result = benchmarkGroup(parser, group);
      totalMs += result.totalMs;
      operations += result.operations;
    }

    const avgMs = totalMs / operations;
    const opsPerSec = operations / (totalMs / 1000);

    console.log(
      `${pad(parser.name, 14)}${pad(formatMs(totalMs), 14)}${pad(formatUs(avgMs), 16)}${pad(formatOps(opsPerSec), 14)}${pad(operations, 14)}`
    );
  }

  console.log('');
};

const printInterpretationHint = (): void => {
  console.log('=== Interpretation Hint ===');
  console.log('- Prefer correctness first: a faster parser with AST mismatches is not a useful replacement.');
  console.log('- Compare SHORT vs LONG datasets to see whether parser overhead or scaling dominates.');
  console.log('- MALFORMED results are useful for discussing fault tolerance and fallback behavior.');
};

const main = (): void => {
  const parsers: MessageParser[] = [
    createHandwrittenParser(),
    createChevrotainParser(),
    createPeggyParser(),
  ];

  const correctnessPassed = runCorrectnessCheck(parsers);
  if (!correctnessPassed) {
    console.error('Correctness mismatches found. Fix AST parity before trusting benchmark results.');
    process.exitCode = 1;
    return;
  }

  for (const group of DATASET_GROUPS) {
    printGroupBenchmark(group, parsers);
  }

  printOverallSummary(parsers);
  printInterpretationHint();
};

main();

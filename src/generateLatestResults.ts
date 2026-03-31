import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const runNodeScript = (scriptName: string): string =>
  execFileSync(process.execPath, [join(__dirname, scriptName)], {
    encoding: 'utf8',
  });

const main = (): void => {
  const compareOutput = runNodeScript('compareAst.js').trim();
  const benchmarkOutput = runNodeScript('benchmark.js').trim();
  const bundleOutput = runNodeScript('bundleSize.js').trim();

  const content = `# Latest Results

Generated on: ${new Date().toISOString()}
Node version: ${process.version}

## Correctness

\`\`\`text
${compareOutput}
\`\`\`

## Benchmark

\`\`\`text
${benchmarkOutput}
\`\`\`

## Bundle Size Snapshot

\`\`\`text
${bundleOutput}
\`\`\`
`;

  writeFileSync(join(process.cwd(), 'LATEST_RESULTS.md'), content, 'utf8');
  console.log('Wrote LATEST_RESULTS.md');
};

main();

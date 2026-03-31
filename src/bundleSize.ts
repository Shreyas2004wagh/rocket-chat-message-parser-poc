import { gzipSync } from 'node:zlib';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

type SizeRow = {
  parser: string;
  file: string;
  rawBytes: number;
  gzipBytes: number;
};

const DIST_DIR = join(__dirname);

const files: Array<{ parser: string; file: string }> = [
  { parser: 'handwritten', file: 'handwrittenParser.js' },
  { parser: 'chevrotain', file: 'chevrotainParser.js' },
  { parser: 'peggy', file: 'peggyParser.js' },
];

const pad = (value: string | number, width: number): string =>
  String(value).padEnd(width, ' ');

const formatBytes = (value: number): string => value.toLocaleString('en-US');

const collectRow = (entry: { parser: string; file: string }): SizeRow => {
  const filePath = join(DIST_DIR, entry.file);
  const rawBytes = statSync(filePath).size;
  const contents = readFileSync(filePath);
  const gzipBytes = gzipSync(contents).length;

  return {
    parser: entry.parser,
    file: entry.file,
    rawBytes,
    gzipBytes,
  };
};

const main = (): void => {
  const rows = files.map(collectRow);

  console.log('=== Bundle Size Snapshot ===');
  console.log(
    `${pad('Parser', 14)}${pad('Built file', 22)}${pad('Raw bytes', 14)}${pad('Gzip bytes', 14)}`
  );
  console.log('-'.repeat(64));

  for (const row of rows) {
    console.log(
      `${pad(row.parser, 14)}${pad(row.file, 22)}${pad(formatBytes(row.rawBytes), 14)}${pad(formatBytes(row.gzipBytes), 14)}`
    );
  }

  console.log('');
  console.log(
    'Note: this is a built-file snapshot for the isolated parser modules, not a full application bundle measurement.'
  );
};

main();

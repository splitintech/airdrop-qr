import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.cwd();
const consumer = mkdtempSync(join(tmpdir(), 'airdrop-qr-consumer-'));

function run(command, args, cwd) {
  return execFileSync(command, args, { cwd, encoding: 'utf8' });
}

try {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const [packed] = JSON.parse(run('npm', ['pack', '--json', '--pack-destination', consumer], root));
  const installArgs = ['install', '--ignore-scripts', '--no-audit', '--no-fund'];
  if (process.env.PACK_OFFLINE) installArgs.push('--offline');
  run('npm', [...installArgs, join(consumer, packed.filename)], consumer);

  const entries = Object.keys(pkg.exports).map(key => pkg.name + (key === '.' ? '' : key.slice(1)));
  const imports = JSON.stringify(entries);
  run(process.execPath, ['--input-type=module', '-e', `for (const name of ${imports}) await import(name)`], consumer);
  run(process.execPath, ['-e', `for (const name of ${imports}) require(name)`], consumer);

  const catalogFile = join(consumer, 'node_modules', pkg.name, 'examples', 'sample-catalog.json');
  const output = join(consumer, 'cards');
  run('npm', ['exec', '--offline', '--', 'airdrop-qr', '--out', output, '--catalog', catalogFile], consumer);
  const index = readFileSync(join(output, 'index.html'), 'utf8');
  for (const entry of JSON.parse(readFileSync(catalogFile, 'utf8')).entries) {
    assert.ok(index.includes(`href="./${entry.slug}.html"`), entry.slug);
    const html = readFileSync(join(output, entry.slug + '.html'), 'utf8');
    assert.ok(html.includes('<svg') && html.includes(entry.url), entry.slug);
  }
  console.log(`Verified ${pkg.name}@${pkg.version}, ${entries.length} ESM and CJS exports, and the installed CLI: ${packed.integrity}`);
} finally {
  rmSync(consumer, { recursive: true, force: true });
}

/**
 * Installs the packed SDK in an app of its own, the way a developer does, and
 * checks its types and what a browser gets.
 */
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const APP = join(import.meta.dirname, 'app');

function run(command, folder = APP) {
  return execSync(command, {
    cwd: folder,
    stdio: 'pipe',
    encoding: 'utf8',
  });
}

try {
  rmSync(join(APP, 'node_modules/@filegrove'), {
    recursive: true,
    force: true,
  });
  const packed = run(
    `npm pack --json --pack-destination "${APP}"`,
    join(APP, '../../..'),
  );
  const [{ filename }] = JSON.parse(packed);
  run(`npm install --no-save ${filename}`);

  assert(
    existsSync(join(APP, 'node_modules/@filegrove/sdk/filegrove-for-ai.md')),
    'The package came without the guide for AI assistants',
  );

  run('npx tsc -p tsconfig.json');
  run('npx tsc -p tsconfig.browser.json');

  const script = run('node bundle.js browser.ts');
  assert(script.includes('X-Filegrove'), 'The browser did not get the client');
  assert(!script.includes('FILEGROVE_API_KEY'), 'The browser got server code');

  assert.throws(
    () => run('node bundle.js wrong.ts'),
    /server-refused-in-browsers/,
    'A browser bundle must not accept @filegrove/sdk/server',
  );
  console.log('The package works.');
} catch (error) {
  // The output of the command says more than the error.
  console.error(error.stdout || error);
  process.exitCode = 1;
}

/** Prints what a browser gets for a file, such as `node bundle.js browser.ts`. */
import { build } from 'vite';

const [{ output }] = await build({
  logLevel: 'silent',
  build: {
    write: false,
    lib: { entry: process.argv[2], formats: ['es'], fileName: 'bundle' },
  },
});

process.stdout.write(output[0].code);

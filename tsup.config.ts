import { defineConfig } from 'tsup';
import { writeFileSync, readFileSync, chmodSync } from 'fs';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  clean: true,
  shims: true,
  onSuccess: async () => {
    // shebang を先頭に追加して実行可能にする
    const content = readFileSync('dist/index.js', 'utf-8');
    writeFileSync('dist/index.js', '#!/usr/bin/env node\n' + content);
    chmodSync('dist/index.js', 0o755);
  },
});

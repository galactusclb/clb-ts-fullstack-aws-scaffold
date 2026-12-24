import { defineConfig } from 'tsup';

export default defineConfig({
    // instrumentation is its own entry so it runs before server.js loads the libraries it patches
    entry: ['src/server.ts', 'src/instrumentation.ts'],
    format: ['esm'],
    target: 'es2023',
    sourcemap: true,
    clean: true,
    outDir: 'dist',
});

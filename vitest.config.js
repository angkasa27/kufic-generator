import { defineConfig } from 'vitest/config';

// The layout tests check thousands of drawings, so they need more than the usual five seconds
export default defineConfig({ test: { include: ['tests/**/*.test.js'], testTimeout: 60_000 } });

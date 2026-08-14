const path = require('node:path')
const { configDefaults, defineConfig } = require('vitest/config')

module.exports = defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    environment: 'jsdom',
    exclude: [...configDefaults.exclude, 'tests/scripts/**'],
    pool: 'threads',
    setupFiles: ['./tests/setup.ts'],
  },
})

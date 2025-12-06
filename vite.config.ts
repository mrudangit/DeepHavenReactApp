import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['@deephaven/iris-grid', '@deephaven/grid'],
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Suppress deprecation warnings from third-party dependencies
        // These warnings come from DeepHaven components and Bootstrap
        // Using the Sass API to silence specific deprecation warnings
        api: 'modern-compiler',
        silenceDeprecations: ['import', 'global-builtin', 'abs-percent'],
        quietDeps: true,
      },
    },
  },
})

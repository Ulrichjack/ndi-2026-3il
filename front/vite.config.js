import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      // lcov pour SonarCloud, text pour la lecture en CI
      reporter: ['text-summary', 'lcov'],
      reportsDirectory: './coverage',
      // Le moteur du jeu vit hors de src : on l'inclut explicitement.
      include: ['src/**/*.{js,jsx}', '../pingouin/*.js'],
      exclude: ['src/**/*.test.{js,jsx}', 'src/main.jsx', 'src/assets/**'],
    },
  },
  server: {
    proxy: {
      '/api': { target: 'http://localhost:8000', changeOrigin: true },
      '/admin': { target: 'http://localhost:8000', changeOrigin: true },
      '/pingouin': { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
})

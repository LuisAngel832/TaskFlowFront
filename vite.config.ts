import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { tsconfigPaths: true },
  // El CORS de la API solo admite http://localhost:5173 por defecto.
  server: { port: 5173, strictPort: true },
  // Con `css`, los tests pueden leer los tokens.
  test: { environment: 'node', include: ['src/**/*.test.ts'], css: true },
})

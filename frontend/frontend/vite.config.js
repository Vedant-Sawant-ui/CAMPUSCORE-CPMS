import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: { // <<<--- Add this 'server' section
    proxy: {
      // String shorthand: forward API requests to your backend
      '/api': {
         target: 'http://localhost:5000', // Your backend server URL
         changeOrigin: true, // Recommended for virtual hosted sites
         // secure: false, // Uncomment if backend is not HTTPS
         // rewrite: (path) => path.replace(/^\/api/, ''), // Use if backend routes DON'T start with /api
      },
    },
  },
})

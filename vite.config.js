// vite.config.js

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    // Esta línea te permite acceder a tu proyecto desde la red local
    // y desde otros dispositivos (como tu móvil) si están en la misma red.
    allowedHosts: true,

    // Este bloque de cabeceras es la solución al error
    // "Cross-Origin-Opener-Policy" que bloqueaba el popup de Google.
    headers: {
      'Cross-Origin-Opener-Policy': 'unsafe-none'
    }
  }
})
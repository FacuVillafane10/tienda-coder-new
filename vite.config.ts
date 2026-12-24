import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    // Bootstrap 5.3 todavía usa sintaxis vieja de Sass (@import): se silencian esos avisos
    preprocessorOptions: {
      scss: { quietDeps: true, silenceDeprecations: ['import'] },
    },
  },
  build: {
    // Las fuentes van siempre como archivo: la Content-Security-Policy no permite fuentes "data:"
    assetsInlineLimit: (archivo) => (archivo.endsWith('.woff2') ? false : undefined),
    rolldownOptions: {
      output: {
        // Las librerías van aparte: al publicar un cambio del sitio, el cliente no las vuelve a bajar.
        // firebase/auth queda afuera a propósito: la usa solo el panel y se descarga con él.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'firebase', test: /node_modules[\\/](firebase[\\/](app|firestore)|@firebase[\\/](app|component|firestore|logger|util|webchannel-wrapper)|idb)[\\/]/ },
          ],
        },
      },
    },
  },
})

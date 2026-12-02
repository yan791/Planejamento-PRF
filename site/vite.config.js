import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // caminhos relativos: o mesmo build funciona no localhost e em yan791.github.io/Planejamento-PRF/
  base: './',
  plugins: [react()],
  // o OneDrive transforma node_modules em atalhos de nuvem; sem isto o build perde os imports
  resolve: { preserveSymlinks: true },
  build: { target: 'es2022' },
})

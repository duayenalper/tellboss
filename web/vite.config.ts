import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages: https://duayenalper.github.io/tellboss/
// Local/other hosts: leave unset or VITE_BASE=/
const base = process.env.VITE_BASE ?? '/'

export default defineConfig({
  plugins: [react()],
  base,
})


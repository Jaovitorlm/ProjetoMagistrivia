import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // O chunk da partida carrega o banco de questões (texto das provas), baixado
    // em segundo plano depois da tela inicial; o bundle inicial fica bem abaixo disso.
    chunkSizeWarningLimit: 1000,
  },
})

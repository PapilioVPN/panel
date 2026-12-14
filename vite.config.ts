import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const { CORE_API_ORIGIN } = loadEnv(mode, process.cwd(), 'CORE_API_')
  return {
    plugins: [vue()],
    server: { proxy: { '/admin': CORE_API_ORIGIN ?? 'http://127.0.0.1:8080' } },
  }
})

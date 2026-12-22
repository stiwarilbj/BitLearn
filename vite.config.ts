import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'os-lessons',
              test: /[\\/]src[\\/]os[\\/](cpu|course|devices|files|ipc|isolation|kernel|memory|paging|threads|tools)\.ts$/,
            },
            {
              name: 'language-lessons',
              test: /[\\/]src[\\/]llm[\\/](text|vectors|attention|learning|scale|inference|retrieval|evaluation|model|course)\.ts$/,
            },
            {
              name: 'interview-lessons',
              test: /[\\/]src[\\/]dsa[\\/](foundations|patterns|structures|networks|choices|rounds|model|course)\.ts$/,
            },
          ],
        },
      },
    },
  },
})

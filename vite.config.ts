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
              name: 'language-pages',
              test: /[\\/]src[\\/](llm[\\/]pages[\\/]\w+|read[\\/]glossary)\.ts$/,
            },
            {
              name: 'opening-questions',
              test: /[\\/]src[\\/]play[\\/](machine|systems|dsa|operating|architecture|concepts|openers)\.ts$/,
            },
            {
              name: 'concepts-lessons',
              test: /[\\/]src[\\/]concepts[\\/](course|tools|process|runtime|network|data|service|quality|rounds)\.ts$/,
            },
            {
              name: 'architecture-lessons',
              test: /[\\/]src[\\/]arch[\\/](course|frames|tools|logic|arithmetic|numbers|processor|speed|execution|locality|storage|sharing|parallel)\.ts$/,
            },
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

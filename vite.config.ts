import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    // With a custom domain (CUSTOM_DOMAIN, set in the deploy workflow) the site sits at the
    // root. Without one, GitHub Pages serves it at /<repository name>/. Locally it is /paradigm-group/.
    const repository = process.env.GITHUB_REPOSITORY?.split('/')[1];
    return {
      base: process.env.CUSTOM_DOMAIN ? '/' : `/${repository ?? 'paradigm-group'}/`,
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});

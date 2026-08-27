import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, UserConfig, Plugin } from 'vite';

// Plugin to strip `crossorigin` attribute from tags in built index.html for older TV browser compatibility
function tvBrowserCompatPlugin(): Plugin {
  return {
    name: 'tv-browser-compat',
    transformIndexHtml(html) {
      // Remove crossorigin attributes that cause security failures in older TV WebViews
      return html.replace(/\s+crossorigin(="[^"]*"|='[^']*'|=[^ >]+)?/gi, '');
    },
  };
}

export default defineConfig((): UserConfig => {
  return {
    base: './',
    plugins: [react(), tailwindcss(), tvBrowserCompatPlugin()],
    esbuild: {
      target: 'es2015',
      legalComments: 'none',
    },
    build: {
      target: ['es2015', 'chrome58', 'safari11', 'edge18'],
      cssTarget: ['chrome58', 'safari11', 'edge18'],
      minify: 'esbuild',
      sourcemap: false,
      rollupOptions: {
        output: {
          entryFileNames: 'assets/[name].js',
          chunkFileNames: 'assets/[name].js',
          assetFileNames: 'assets/[name].[ext]',
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

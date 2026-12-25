import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      '/api': {
        target: 'https://joechamdani.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Target modern browsers for smaller bundle
    target: 'es2020',
    // Optimize CSS
    cssMinify: true,
    // Generate smaller sourcemaps for production
    sourcemap: false,
    rollupOptions: {
      // zod 4 ships @__PURE__ inside comments Rollup can't place; harmless, so skip that one warning
      onwarn(warning, warn) {
        if (warning.code === 'INVALID_ANNOTATION' && warning.id?.includes('/node_modules/zod/')) return;
        warn(warning);
      },
      output: {
        // By package folder, so React itself never ends up inside the animation chunk
        manualChunks(id) {
          if (id.includes('commonjsHelpers') || id.includes('vite/preload-helper')) return 'vendor-react';
          const pkg = id.split('node_modules/').pop()?.match(/^(@[^/]+\/[^/]+|[^/]+)/)?.[0];
          if (!pkg || !id.includes('node_modules/')) return;
          if (['react', 'react-dom', 'scheduler', 'react-router'].includes(pkg)) return 'vendor-react';
          if (['framer-motion', 'motion-dom', 'motion-utils'].includes(pkg) || pkg.startsWith('@radix-ui/')) return 'vendor-ui';
          if (['date-fns', 'clsx', 'tailwind-merge'].includes(pkg)) return 'vendor-utils';
          if (pkg === 'lucide-react') return 'vendor-icons';
        },
      },
    },
    // Reduce chunk size warnings
    chunkSizeWarningLimit: 600,
  },
}));

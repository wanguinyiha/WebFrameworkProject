import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite dev server proxies every /api request to the Express backend,
// so the React code can call relative URLs without hardcoding the backend URL.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
  build: {
    // Recharts is a large dependency; its isolated chunk is expected to be
    // close to 500 kB, so the default warning threshold is raised slightly.
    chunkSizeWarningLimit: 550,
    rollupOptions: {
      output: {
        // Split the heavy charting library into its own chunk so the
        // main bundle stays small and caches cleanly.
        manualChunks: {
          charts: ["recharts"],
          vendor: ["react", "react-dom", "react-router"],
        },
      },
    },
  },
  preview: {
    port: 4173,
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});

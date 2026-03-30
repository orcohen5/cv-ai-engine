import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * In Docker Compose, set VITE_DEV_PROXY_TARGET=http://backend:3001 so the Vite
 * proxy reaches the backend service. On the host machine, default localhost works.
 */
const apiProxyTarget =
  process.env.VITE_DEV_PROXY_TARGET ?? "http://localhost:3001";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    proxy: {
      "/api": {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
  },
});

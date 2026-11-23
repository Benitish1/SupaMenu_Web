import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Forward API calls to the Express server so the app and API share one origin in dev
    proxy: {
      "/api": { target: "http://localhost:5200", changeOrigin: true },
    },
  },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // lets you open it from another device on the same Wi-Fi
    port: 5173,
  },
  build: {
    rollupOptions: {
      // Two real entry points -> two separate bundles at build time.
      // Visiting "/" never downloads the admin console's JS (including
      // recharts, the product table, etc.) and vice versa.
      input: {
        main: resolve(__dirname, "index.html"),
        admin: resolve(__dirname, "admin/index.html"),
      },
    },
  },
});

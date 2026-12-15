import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import crypto from "crypto";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3001",
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3001",
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: "node",
    env: {
      JWT_SECRET: process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex"),
    },
    include: ["src/**/*.test.{ts,tsx}", "server/**/*.test.{ts,tsx}"],
    exclude: ["node_modules", "dist", "dist-server", "e2e/**"],
  },
});

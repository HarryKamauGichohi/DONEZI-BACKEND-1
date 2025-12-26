// vite.config.mts
// This file configures Vite to work with a basic React frontend.
// We keep it very simple: a single-page app that talks to the Donezi backend.

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});



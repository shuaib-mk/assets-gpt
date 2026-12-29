import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { globSync } from "node:fs";

// Every preview page is a build entry, so `npm run build` produces a static site.
const pages = ["index.html", ...globSync("assets/**/*.html")];

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: { input: Object.fromEntries(pages.map((p) => [p.replace(/\.html$/, ""), p])) },
  },
});

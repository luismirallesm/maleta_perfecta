import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Rutas relativas: funciona en GitHub Pages bajo /maleta_perfecta/ y en cualquier hosting.
  base: "./",
});

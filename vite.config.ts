import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Um único HTML, com fonte e script embutidos: abre em qualquer lugar por link.
export default defineConfig({
  base: "./",
  plugins: [viteSingleFile()],
});

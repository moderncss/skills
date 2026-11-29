// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  markdown: {
    shikiConfig: {
      themes: {
        light: "one-light",
        dark: "min-dark",
      },
      defaultColor: "light-dark()",
    },
  },
});

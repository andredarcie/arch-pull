import { build } from "vite";
import { mkdir, writeFile, readFile, readdir } from "node:fs/promises";

const themes = {};
for (const file of await readdir("public/themes")) {
  if (file.endsWith(".json"))
    themes[file.slice(0, -5)] = JSON.parse(
      await readFile("public/themes/" + file, "utf8"),
    );
}
const { output } = await build({
  base: "./",
  define: { __ARCHPULL_THEMES__: JSON.stringify(themes) },
  build: {
    write: false,
    assetsInlineLimit: Infinity,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const script = output.find((f) => f.type === "chunk" && f.isEntry).code;
const css = output.find((f) => f.fileName.endsWith(".css")).source;
const icon = (await readFile("public/favicon.svg")).toString("base64");
const html = (await readFile("index.html", "utf8"))
  .replace("/favicon.svg", "data:image/svg+xml;base64," + icon)
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    '<script type="module" src="/src/main.tsx"></script>',
    () =>
      '<script type="module">' +
      script.replaceAll(/<\/script/gi, "<\\/script") +
      "</script>",
  );
await mkdir("portable", { recursive: true });
await writeFile("portable/ArchPull.html", html);

import { build } from "esbuild";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outdir = path.join(root, "dist");

await rm(outdir, { recursive: true, force: true });
await mkdir(outdir, { recursive: true });

await build({
  absWorkingDir: root,
  entryPoints: {
    background: "src/background.ts",
    content: "src/content.ts",
    popup: "src/popup.ts",
  },
  outdir,
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["chrome120"],
  sourcemap: false,
  minify: false,
  minifySyntax: true,
  logLevel: "info",
});

for (const file of ["popup.html", "popup.css"]) {
  await cp(path.join(root, "src", file), path.join(outdir, file));
}

await cp(path.join(root, "src", "_locales"), path.join(outdir, "_locales"), { recursive: true });

await cp(path.join(root, "icons"), path.join(outdir, "icons"), { recursive: true });

await cp(path.join(root, "LICENSE"), path.join(outdir, "LICENSE"));

const manifest = JSON.parse(await readFile(path.join(root, "src", "manifest.json"), "utf8"));
await writeFile(path.join(outdir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

console.log(`built extension -> ${outdir}`);

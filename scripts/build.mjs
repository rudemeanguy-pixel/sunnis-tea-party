// Bundles the game with esbuild into dist/. Pass --serve to also run a local dev server.
import * as esbuild from "esbuild";
import { cpSync, mkdirSync, rmSync } from "node:fs";

const serve = process.argv.includes("--serve");
const outdir = "dist";

rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });

const options = {
  entryPoints: ["src/main.tsx"],
  bundle: true,
  outfile: outdir + "/app.js",
  format: "iife",
  target: ["es2019"],
  jsx: "automatic",
  minify: !serve,
  sourcemap: serve,
  define: { "process.env.NODE_ENV": serve ? '"development"' : '"production"' },
  alias: { "grok/canvas": "./src/grok-canvas.ts" },
  logLevel: "info",
};

const copyStatic = () => cpSync("index.html", outdir + "/index.html");

if (serve) {
  const ctx = await esbuild.context(options);
  copyStatic();
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: outdir, host: "127.0.0.1", port: 5173 });
  console.log("Sunni's Tea Party dev server: http://localhost:" + port);
} else {
  await esbuild.build(options);
  copyStatic();
  console.log("Built dist/ (open dist/index.html or serve the dist folder).");
}

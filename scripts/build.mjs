// Builds the web app into ./www (used by Capacitor and by GitHub Pages).
import { build, context } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';

const serve = process.argv.includes('--serve');
rmSync('www', { recursive: true, force: true });
mkdirSync('www', { recursive: true });
cpSync('src/fonts', 'www/fonts', { recursive: true });
for (const f of ['index.html', 'styles.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']) cpSync(`src/${f}`, `www/${f}`);
writeFileSync('www/sw.js', readFileSync('src/sw.js', 'utf8').replace('__BUILD__', Date.now().toString(36)));

const opts = {
  entryPoints: ['src/js/main.js'], bundle: true, outfile: 'www/app.js', format: 'iife',
  target: ['chrome79', 'safari14'], minify: !serve, sourcemap: serve, legalComments: 'none',
};
if (serve) {
  const ctx = await context(opts);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: 'www', port: 8080 });
  console.log(`Dev server: http://localhost:${port}`);
} else {
  await build(opts);
  console.log('Built www/');
}

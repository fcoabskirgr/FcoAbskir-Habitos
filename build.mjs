// Compila la app en dist/ con esbuild y genera el service worker con la lista de archivos.
// Uso:  node build.mjs          → compila
//       node build.mjs --serve  → compila y sirve dist/ en http://localhost:5173
import * as esbuild from 'esbuild';
import { readFile, writeFile, rm, mkdir, cp, readdir, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, extname, relative } from 'node:path';
import { createHash } from 'node:crypto';

const DIST = 'dist';
const pkg = JSON.parse(await readFile('package.json', 'utf8'));

async function listFiles(dir) {
  const out = [];
  for (const name of await readdir(dir)) {
    const full = join(dir, name);
    const s = await stat(full);
    if (s.isDirectory()) out.push(...(await listFiles(full)));
    else out.push(full);
  }
  return out;
}

async function build() {
  await rm(DIST, { recursive: true, force: true });
  await mkdir(join(DIST, 'assets'), { recursive: true });

  const result = await esbuild.build({
    entryPoints: ['src/main.jsx'],
    bundle: true,
    minify: true,
    sourcemap: false,
    format: 'esm',
    target: ['safari15'],
    outdir: join(DIST, 'assets'),
    entryNames: 'app-[hash]',
    assetNames: '[name]-[hash]',
    jsx: 'automatic',
    loader: { '.js': 'jsx' },
    external: ['/fonts/*', '/icons/*'],
    define: {
      'process.env.NODE_ENV': '"production"',
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
    metafile: true,
    logLevel: 'warning',
  });

  const outputs = Object.keys(result.metafile.outputs);
  const js = outputs.find((f) => f.endsWith('.js'));
  const css = outputs.find((f) => f.endsWith('.css'));

  await cp('public', DIST, { recursive: true });

  const html = (await readFile('index.html', 'utf8'))
    .replace('%APP_JS%', '/' + relative(DIST, js))
    .replace('%APP_CSS%', '/' + relative(DIST, css));
  await writeFile(join(DIST, 'index.html'), html);

  const files = (await listFiles(DIST))
    .map((f) => '/' + relative(DIST, f).split('\\').join('/'))
    .filter((f) => !f.endsWith('.txt') && f !== '/sw.js' && f !== '/_headers');
  const hash = createHash('sha256');
  for (const f of files.sort()) hash.update(f + (await readFile(join(DIST, f))).length);
  const version = pkg.version + '-' + hash.digest('hex').slice(0, 10);

  const sw = (await readFile('src/sw.js', 'utf8'))
    .replace('__VERSION__', version)
    .replace('__ASSETS__', JSON.stringify(['/', ...files]));
  await writeFile(join(DIST, 'sw.js'), sw);

  console.log(`Compilado ${version}: ${files.length} archivos en ${DIST}/`);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
};

function serve(port = 5173) {
  createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    try {
      const body = await readFile(join(DIST, path));
      res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      const body = await readFile(join(DIST, 'index.html'));
      res.writeHead(200, { 'Content-Type': TYPES['.html'] });
      res.end(body);
    }
  }).listen(port, () => console.log(`Sirviendo en http://localhost:${port}`));
}

await build();
if (process.argv.includes('--serve')) serve();

// Arma el sitio de GitHub Pages con todas las muestras de este repo.
// Cada subcarpeta con un index.html es una muestra. El título de la tarjeta
// sale del <title> del HTML y la descripción de <meta name="description">.
// Uso: node build-index.mjs [carpeta-salida]   (por defecto _site)
import { readdirSync, readFileSync, statSync, mkdirSync, cpSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const demosDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.argv[2] ?? '_site';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

function lastUpdate(path) {
  try {
    const d = execSync(`git log -1 --format=%cs -- "${path}"`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (d) return d;
  } catch {}
  return statSync(path).mtime.toISOString().slice(0, 10);
}

const demos = readdirSync(demosDir)
  .filter((name) => !name.startsWith('.') && !name.startsWith('_') && name !== 'node_modules')
  .filter((name) => statSync(join(demosDir, name)).isDirectory())
  .filter((name) => existsSync(join(demosDir, name, 'index.html')))
  .map((name) => {
    const file = join(demosDir, name, 'index.html');
    const html = readFileSync(file, 'utf8');
    const title = decode(html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() || name);
    const description = decode(html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1]?.trim() || '');
    return { name, title, description, updated: lastUpdate(join(demosDir, name)) };
  })
  .sort((a, b) => b.updated.localeCompare(a.updated) || a.name.localeCompare(b.name));

mkdirSync(outDir, { recursive: true });
for (const d of demos) cpSync(join(demosDir, d.name), join(outDir, d.name), { recursive: true });
writeFileSync(join(outDir, '.nojekyll'), '');

const cards = demos.map((d) => `
      <a class="card" href="./${encodeURIComponent(d.name)}/">
        <span class="date">${esc(d.updated)}</span>
        <h2>${esc(d.title)}</h2>
        ${d.description ? `<p>${esc(d.description)}</p>` : ''}
        <span class="go">Abrir muestra →</span>
      </a>`).join('');

writeFileSync(join(outDir, 'index.html'), `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GestionGym · Muestras</title>
  <meta name="robots" content="noindex">
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: #0b0d10; color: #e8eaed; }
    main { max-width: 960px; margin: 0 auto; padding: 48px 20px; }
    h1 { font-size: 2rem; margin: 0 0 4px; letter-spacing: -0.02em; }
    .sub { color: #9aa0a6; margin: 0 0 32px; }
    .grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
    .card { display: flex; flex-direction: column; gap: 8px; padding: 20px; border-radius: 14px; background: #15181d; border: 1px solid #23272e; color: inherit; text-decoration: none; transition: border-color .15s, transform .15s; }
    .card:hover { border-color: #f97316; transform: translateY(-2px); }
    .card h2 { font-size: 1.1rem; margin: 0; }
    .card p { margin: 0; color: #b0b5bb; font-size: .95rem; }
    .date { font-size: .8rem; color: #7d838a; font-variant-numeric: tabular-nums; }
    .go { margin-top: auto; color: #f97316; font-weight: 600; font-size: .9rem; }
  </style>
</head>
<body>
  <main>
    <h1>GestionGym · Muestras</h1>
    <p class="sub">${demos.length} muestra${demos.length === 1 ? '' : 's'} navegable${demos.length === 1 ? '' : 's'}, con datos ficticios. La más reciente primero.</p>
    <div class="grid">${cards}
    </div>
  </main>
</body>
</html>
`);

console.log(`Sitio armado en ${outDir} con ${demos.length} muestras:`);
for (const d of demos) console.log(` - ${d.name}: ${d.title} (${d.updated})`);

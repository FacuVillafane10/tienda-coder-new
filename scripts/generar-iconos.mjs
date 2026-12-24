// Arma una fuente con solo los íconos de Bootstrap Icons que usa el sitio (de ~2000 quedan ~40).
// Busca los nombres "bi-..." en src/ y escribe src/styles/iconos/. Corre solo antes de "dev" y "build":
// para usar un ícono nuevo alcanza con escribir su nombre (si el sitio ya está abierto en "dev", reiniciarlo).
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const origen = dirname(createRequire(import.meta.url).resolve('bootstrap-icons/font/bootstrap-icons.json'));
const destino = join(raiz, 'src/styles/iconos');

const codigos = JSON.parse(await readFile(join(origen, 'bootstrap-icons.json'), 'utf8'));

const usados = new Set();
for (const archivo of await readdir(join(raiz, 'src'), { recursive: true })) {
  if (!/\.(jsx?|tsx?)$/.test(archivo)) continue;
  const texto = await readFile(join(raiz, 'src', archivo), 'utf8');
  for (const [, nombre] of texto.matchAll(/\bbi-([a-z0-9]+(?:-[a-z0-9]+)*)/g)) usados.add(nombre);
}

const nombres = [...usados].sort();
const inexistentes = nombres.filter((n) => !codigos[n]);
if (inexistentes.length > 0) {
  throw new Error(`Estos íconos no existen en Bootstrap Icons: ${inexistentes.join(', ')}`);
}

const fuente = await subsetFont(
  await readFile(join(origen, 'fonts/bootstrap-icons.woff2')),
  nombres.map((n) => String.fromCodePoint(codigos[n])).join(''),
  { targetFormat: 'woff2' }
);

const css = `/* Generado por scripts/generar-iconos.mjs: no editar a mano */
@font-face {
  font-display: block;
  font-family: 'bootstrap-icons';
  src: url('./iconos.woff2') format('woff2');
}

.bi::before {
  display: inline-block;
  font-family: 'bootstrap-icons' !important;
  font-style: normal;
  font-weight: normal !important;
  font-variant: normal;
  text-transform: none;
  line-height: 1;
  vertical-align: -0.125em;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

${nombres.map((n) => `.bi-${n}::before { content: '\\${codigos[n].toString(16)}'; }`).join('\n')}
`;

await mkdir(destino, { recursive: true });
await writeFile(join(destino, 'iconos.woff2'), fuente);
await writeFile(join(destino, 'iconos.css'), css);
console.log(`Íconos: ${nombres.length} (${(fuente.length / 1024).toFixed(1)} KB)`);

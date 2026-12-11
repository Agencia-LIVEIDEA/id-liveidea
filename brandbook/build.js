#!/usr/bin/env node
/* Gera o brandbook LIVEIDEA em PDF (e PNGs de revisão) a partir de brandbook.html.
 *
 *   node brandbook/build.js --kit $DS_KIT --react <pasta com react/ e react-dom/> \
 *        --out brandbook/brandbook-liveidea.pdf [--png <pasta>] [--pages 1,5,12]
 *
 * O HTML não guarda cor, fonte nem componente: tudo vem do kit da versão do design system
 * baixada por .claude/skills/id-liveidea/scripts/sync_ds.sh (tokens.css, fontes, bundle).
 * Use build.sh, que faz a sincronização e baixa o React antes.
 */
const fs = require('fs');
const path = require('path');

function args() {
  const a = {}; const v = process.argv.slice(2);
  for (let i = 0; i < v.length; i++) {
    if (v[i].startsWith('--')) { const k = v[i].slice(2); a[k] = (v[i + 1] && !v[i + 1].startsWith('--')) ? v[++i] : true; }
  }
  return a;
}

(async () => {
  const a = args();
  if (!a.kit || !a.react || !a.out) { console.error('Uso: ver o cabeçalho. --kit, --react e --out são obrigatórios.'); process.exit(1); }
  const { chromium } = require('playwright');
  const here = __dirname;
  const kit = path.resolve(a.kit);
  const manifest = JSON.parse(fs.readFileSync(path.join(kit, 'manifest.json'), 'utf8'));
  const dsDir = manifest.ds_dir;
  const read = (p) => fs.readFileSync(p, 'utf8');
  const react = path.resolve(a.react);

  const svg = {
    logo: read(path.join(dsDir, 'assets/Logos/liveidea-grafite.svg')).replace(/#121212/g, 'currentColor'),
    simbolo: read(path.join(dsDir, 'assets/Logos/simbolo-i-gradiente.svg')),
  };
  const top = /^## (\S+) · (.+)$/m.exec(read(path.join(dsDir, 'CHANGELOG.md'))) || [];
  const head = [
    `<style>${read(path.join(kit, 'fonts-inline.css'))}</style>`,
    `<style>${read(path.join(kit, 'tokens.css'))}</style>`,
    `<style>${read(path.join(kit, 'components/bundle.css'))}</style>`,
    `<script>${read(path.join(react, 'react/umd/react.production.min.js'))}</script>`,
    `<script>${read(path.join(react, 'react-dom/umd/react-dom.production.min.js'))}</script>`,
    `<script>${read(path.join(kit, 'components/bundle.js'))}</script>`,
    `<script>window.DS = ${JSON.stringify({ version: manifest.version, commit: manifest.commit, date: (top[2] || '').trim(), assets: path.relative(here, path.join(dsDir, 'assets')) })};` +
      `window.SVG = ${JSON.stringify(svg)};</script>`,
  ].join('\n');

  const src = read(path.join(here, 'brandbook.html')).replace('<!--KIT-->', head);
  const tmp = path.join(here, `.__build_${process.pid}.html`);
  fs.writeFileSync(tmp, src);

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', (e) => console.error('Erro na página:', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.error('console:', m.text()); });
  try {
    await page.goto('file://' + tmp, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  } finally { fs.unlinkSync(tmp); }

  const report = await page.evaluate(() => window.__report || {});
  if (report.ghosts && report.ghosts.length) console.log('Ghost ajustado para caber:', JSON.stringify(report.ghosts));
  if (report.overflow && report.overflow.length) console.log('ATENÇÃO, texto passando da caixa:', JSON.stringify(report.overflow));

  await page.pdf({ path: path.resolve(a.out), width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
  console.log('PDF:', path.resolve(a.out), `(${report.pages} páginas, design system v${manifest.version} @ ${manifest.commit})`);

  if (a.png) {
    const dir = path.resolve(a.png); fs.mkdirSync(dir, { recursive: true });
    const only = a.pages ? String(a.pages).split(',').map(Number) : null;
    const els = await page.$$('#root > .page');
    for (let i = 0; i < els.length; i++) {
      if (only && !only.includes(i + 1)) continue;
      await els[i].screenshot({ path: path.join(dir, `p${String(i + 1).padStart(2, '0')}.png`) });
    }
    console.log('PNGs:', dir);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });

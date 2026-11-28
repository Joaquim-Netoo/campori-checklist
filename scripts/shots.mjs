// scripts/shots.mjs: node scripts/shots.mjs [url] [pasta] [seletor-css] [larguras] [abas] [temas]
// ex.: node scripts/shots.mjs http://localhost:5180/ .shots .topo 390,1440 meninos light
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const [, , url = 'http://localhost:5180/', pasta = '.shots', seletor = '', ls = '360,390,768,1440', as = 'meninos,meninas', ts = 'light,dark'] = process.argv;
const larguras = ls.split(',').map(Number);
const abas = as.split(',');
const temas = ts.split(',');

await mkdir(pasta, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' }));
let problemas = 0;
for (const tema of temas) {
  for (const aba of abas) {
    for (const w of larguras) {
      // reduzir movimento: fotos estáticas, sem pegar animação pela metade
      const page = await browser.newPage({ viewport: { width: w, height: 900 }, colorScheme: tema, reducedMotion: 'reduce' });
      const erros = [];
      page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
      page.on('pageerror', (e) => erros.push(e.message));
      page.on('response', (r) => r.status() >= 400 && erros.push(`${r.status()} ${r.url()}`));
      await page.goto(`${url}#${aba}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.locator('.abertura').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
      const horizontal = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      const nome = `${pasta}/${aba}-${tema}-${w}${seletor ? '-' + seletor.replace(/[^a-z]/gi, '') : ''}.png`;
      if (seletor) await page.locator(seletor).first().screenshot({ path: nome });
      else await page.screenshot({ path: nome, fullPage: true });
      if (horizontal || erros.length) problemas++;
      console.log(`${nome} ${horizontal ? 'SCROLL HORIZONTAL' : 'ok'} ${erros.join(' | ')}`);
      await page.close();
    }
  }
}
await browser.close();
process.exit(problemas ? 1 : 0);

// scripts/og.mjs: gera public/og.png (1200×630) para a prévia do link no WhatsApp
import { chromium } from 'playwright-core';
import { readFile, writeFile } from 'node:fs/promises';

const b64 = async (f) => (await readFile(f)).toString('base64');
const titulo = await b64('public/fonts/archivo-125-800.woff2');
const texto = await b64('public/fonts/atkinson-next-700.woff2');
const blocos = Array.from({ length: 12 }, (_, i) => `<i class="${i >= 3 && i < 9 ? 'm' : ''}"></i>`).join('');

const html = `<html><head><style>
@font-face{font-family:A;src:url(data:font/woff2;base64,${titulo});font-weight:800;font-stretch:125%}
@font-face{font-family:K;src:url(data:font/woff2;base64,${texto});font-weight:700}
*{box-sizing:border-box}
body{margin:0;width:1200px;height:630px;background:#3b5b8a;display:flex;align-items:center;padding:0 64px;gap:48px}
.e{flex:none;position:relative;background:#fff;padding:52px 56px 44px 104px;width:720px;clip-path:polygon(36px 0,calc(100% - 36px) 0,100% 36px,100% 100%,0 100%,0 36px);border-radius:0 0 10px 10px}
.f{position:absolute;left:40px;top:58px;width:30px;height:30px;border-radius:50%;background:#3b5b8a;box-shadow:0 0 0 8px #f2b33d}
p{font:700 28px K;color:#3b5b8a;margin:0 0 14px}
h1{font:800 84px/0.92 A;font-stretch:125%;color:#3b5b8a;margin:0;letter-spacing:-0.02em}
.d{display:grid;grid-template-columns:repeat(12,1fr);gap:8px;margin-top:40px}
.d i{aspect-ratio:1;border-radius:6px;background:#f2b33d}.d i.m{background:#3b5b8a}
.r{font:800 52px/1 A;font-stretch:125%;color:#f2b33d;letter-spacing:-0.01em}
.r span{display:block;font-size:44px;margin:10px 0}
</style></head><body>
<div class="e"><span class="f"></span><p>Escudeiros de Cristo · Campori Barretos</p><h1>Checklist<br>da viagem</h1><div class="d">${blocos}</div></div>
<div class="r">Porto Velho<span>↓</span>Barretos</div>
</body></html>`;

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' }));
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await writeFile('public/og.png', await page.screenshot({ type: 'png' }));
await browser.close();
console.log('public/og.png gerado');

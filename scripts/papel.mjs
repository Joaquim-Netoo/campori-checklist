// scripts/papel.mjs: gera os ladrilhos de papel amassado (tileáveis), feitos só com filtros SVG.
// public/papel-claro.webp: quase branco, para background-blend-mode: multiply (os vincos sombreiam o papel claro).
// public/papel.webp: cinza centrado em ~50%, para soft-light no tema escuro (vinco escurece, dobra clareia).
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const T = 600; // lado do ladrilho em px
const svg = (slope, intercept) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="${T}">
  <filter id="amassado" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <!-- vincos grandes: "turbulence" (valor absoluto) faz cristas finas, como dobras -->
    <feTurbulence type="turbulence" baseFrequency="0.0075 0.0095" numOctaves="4" seed="11" stitchTiles="stitch" result="vincos"/>
    <!-- grão da fibra do papel -->
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" stitchTiles="stitch" result="grao"/>
    <feComposite in="vincos" in2="grao" operator="arithmetic" k1="0" k2="1" k3="0.18" k4="0" result="relevo"/>
    <!-- luz rasante: vira relevo de papel -->
    <feDiffuseLighting in="relevo" surfaceScale="4.2" diffuseConstant="1" lighting-color="#ffffff" result="luz">
      <feDistantLight azimuth="225" elevation="48"/>
    </feDiffuseLighting>
    <feColorMatrix in="luz" type="saturate" values="0" result="cinza"/>
    <!-- remapeia o brilho (e limita o contraste, para o texto continuar AA) -->
    <feComponentTransfer in="cinza">
      <feFuncR type="linear" slope="${slope}" intercept="${intercept}"/>
      <feFuncG type="linear" slope="${slope}" intercept="${intercept}"/>
      <feFuncB type="linear" slope="${slope}" intercept="${intercept}"/>
    </feComponentTransfer>
  </filter>
  <rect width="100%" height="100%" filter="url(#amassado)"/>
</svg>`;

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' }));
const page = await browser.newPage({ viewport: { width: T, height: T } });

async function gerar(arquivo, slope, intercept) {
  await page.setContent(`<body style="margin:0">${svg(slope, intercept)}</body>`);
  const png = await page.locator('svg').screenshot();
  // converte para WebP no próprio Chrome
  const b64 = await page.evaluate(async (dados) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + dados;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    c.getContext('2d').drawImage(img, 0, 0);
    const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.8));
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (const x of buf) s += String.fromCharCode(x);
    return btoa(s);
  }, png.toString('base64'));
  const buf = Buffer.from(b64, 'base64');
  await writeFile(`public/${arquivo}`, buf);
  console.log(`public/${arquivo} ${T}×${T} · ${(buf.length / 1024).toFixed(1)} KB`);
}

await gerar('papel.webp', 0.42, 0.25);
await gerar('papel-claro.webp', 0.27, 0.77);
await browser.close();

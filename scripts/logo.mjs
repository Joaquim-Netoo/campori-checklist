// scripts/logo.mjs: node scripts/logo.mjs <caminho/do/logo.pdf>
// Tira o JPEG de dentro do PDF, troca o fundo preto por transparência (só o preto ligado às bordas,
// por preenchimento a partir dos cantos, para não apagar detalhes escuros de dentro do escudo)
// e grava public/logo-escudeiros.webp em dois tamanhos.
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const pdf = await readFile(process.argv[2] ?? 'logo_escudeiros_de_cristo.pdf', 'latin1');

// 1. acha o stream da imagem (/Filter [ /ASCII85Decode /DCTDecode ])
const cabeca = pdf.indexOf('/Subtype /Image');
if (cabeca < 0) throw new Error('PDF sem imagem embutida');
const inicio = pdf.indexOf('stream', cabeca) + 'stream'.length;
const fim = pdf.indexOf('endstream', inicio);
const a85 = pdf.slice(inicio, fim).trim().replace(/^<~/, '').replace(/~>$/, '').replace(/\s+/g, '');

// 2. decodifica ASCII85
function ascii85(txt) {
  const saida = [];
  let grupo = [];
  for (const ch of txt) {
    if (ch === 'z' && grupo.length === 0) { saida.push(0, 0, 0, 0); continue; }
    grupo.push(ch.charCodeAt(0) - 33);
    if (grupo.length === 5) {
      let n = grupo.reduce((acc, d) => acc * 85 + d, 0);
      saida.push((n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255);
      grupo = [];
    }
  }
  if (grupo.length) {
    const falta = 5 - grupo.length;
    while (grupo.length < 5) grupo.push(84);
    const n = grupo.reduce((acc, d) => acc * 85 + d, 0);
    const bytes = [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
    saida.push(...bytes.slice(0, 4 - falta));
  }
  return Buffer.from(saida);
}
const jpeg = ascii85(a85);
if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) throw new Error('Não é JPEG');

// 3. recorta o fundo no Chrome (canvas) e exporta WebP
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' }));
const page = await browser.newPage();
const resultado = await page.evaluate(async (b64) => {
  const img = new Image();
  img.src = 'data:image/jpeg;base64,' + b64;
  await img.decode();
  const w = img.naturalWidth, h = img.naturalHeight;
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const dados = g.getImageData(0, 0, w, h);
  const px = dados.data;
  const escuro = (i) => px[i] < 48 && px[i + 1] < 48 && px[i + 2] < 48;
  // preenchimento a partir das bordas
  const visto = new Uint8Array(w * h);
  const pilha = [];
  for (let x = 0; x < w; x++) pilha.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) pilha.push(y * w, y * w + w - 1);
  while (pilha.length) {
    const p = pilha.pop();
    if (visto[p]) continue;
    visto[p] = 1;
    if (!escuro(p * 4)) continue;
    px[p * 4 + 3] = 0;
    const x = p % w, y = (p / w) | 0;
    if (x > 0) pilha.push(p - 1);
    if (x < w - 1) pilha.push(p + 1);
    if (y > 0) pilha.push(p - w);
    if (y < h - 1) pilha.push(p + w);
  }
  // suaviza a borda: pixel opaco vizinho de transparente perde um pouco de alfa conforme o quão escuro é
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    if (px[i + 3] === 0) continue;
    const x = p % w, y = (p / w) | 0;
    const vizinhoVazio = (x > 0 && px[i - 1] === 0) || (x < w - 1 && px[i + 7] === 0) || (y > 0 && px[i - w * 4 + 3] === 0) || (y < h - 1 && px[i + w * 4 + 3] === 0);
    if (vizinhoVazio) {
      const luz = Math.max(px[i], px[i + 1], px[i + 2]);
      px[i + 3] = Math.min(255, Math.round(luz * 2.2));
    }
  }
  g.putImageData(dados, 0, 0);
  // corta a área transparente em volta
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const exportar = async (altura) => {
    const largura = Math.round((cw * altura) / ch);
    const o = Object.assign(document.createElement('canvas'), { width: largura, height: altura });
    const og = o.getContext('2d');
    og.imageSmoothingQuality = 'high';
    og.drawImage(c, x0, y0, cw, ch, 0, 0, largura, altura);
    const blob = await new Promise((r) => o.toBlob(r, 'image/webp', 0.88));
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (const b of buf) s += String.fromCharCode(b);
    return { b64: btoa(s), largura, altura };
  };
  return { grande: await exportar(480), pequeno: await exportar(240), proporcao: cw / ch };
}, jpeg.toString('base64'));
await browser.close();

await writeFile('public/logo-escudeiros.webp', Buffer.from(resultado.grande.b64, 'base64'));
await writeFile('public/logo-escudeiros-240.webp', Buffer.from(resultado.pequeno.b64, 'base64'));
console.log('logo-escudeiros.webp', resultado.grande.largura, 'x', resultado.grande.altura, '·', Buffer.from(resultado.grande.b64, 'base64').length, 'bytes');
console.log('logo-escudeiros-240.webp', resultado.pequeno.largura, 'x', resultado.pequeno.altura, '·', Buffer.from(resultado.pequeno.b64, 'base64').length, 'bytes');

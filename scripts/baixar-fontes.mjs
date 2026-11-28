// scripts/baixar-fontes.mjs: baixa só o necessário de cada fonte (subset latin, ou só os algarismos)
import { mkdir, writeFile } from 'node:fs/promises';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const G = 'https://fonts.googleapis.com/css2?display=swap&family=';
const ALGARISMOS = '&text=' + encodeURIComponent('0123456789%');
const fontes = [
  { arquivo: 'archivo-125-800.woff2', familia: 'Archivo:wdth,wght@125,800' },
  { arquivo: 'atkinson-next-400.woff2', familia: 'Atkinson+Hyperlegible+Next:wght@400', reserva: 'Atkinson+Hyperlegible:wght@400' },
  { arquivo: 'atkinson-next-700.woff2', familia: 'Atkinson+Hyperlegible+Next:wght@700', reserva: 'Atkinson+Hyperlegible:wght@700' },
  // só os algarismos da Archivo em largura normal: o zero da Atkinson é cortado ("7Ø"), o da Archivo é limpo
  { arquivo: 'numeros-400.woff2', familia: 'Archivo:wght@400', extra: ALGARISMOS },
  { arquivo: 'numeros-700.woff2', familia: 'Archivo:wght@700', extra: ALGARISMOS },
];

async function urlFonte(familia, extra = '') {
  const r = await fetch(G + familia + extra, { headers: { 'User-Agent': UA } });
  if (!r.ok) return null;
  const css = await r.text();
  // subset por texto vem num bloco único; os demais vêm divididos por alfabeto
  const bloco = extra ? css : css.split('/* latin */')[1];
  return bloco?.match(/url\((https:[^)]+)\)\s*format\('woff2'\)/)?.[1] ?? bloco?.match(/url\((https:[^)]+)\)/)?.[1] ?? null;
}

await mkdir('public/fonts', { recursive: true });
for (const f of fontes) {
  let url = await urlFonte(f.familia, f.extra);
  if (!url && f.reserva) {
    console.warn(`${f.familia} indisponível, usando ${f.reserva}`);
    url = await urlFonte(f.reserva);
  }
  if (!url) throw new Error(`Não achei woff2 para ${f.arquivo}`);
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  await writeFile(`public/fonts/${f.arquivo}`, buf);
  console.log(`${f.arquivo}: ${(buf.length / 1024).toFixed(1)} KB`);
}

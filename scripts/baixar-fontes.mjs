// scripts/baixar-fontes.mjs: baixa só o subset latin (cobre acentos do português)
import { mkdir, writeFile } from 'node:fs/promises';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const G = 'https://fonts.googleapis.com/css2?display=swap&family=';
const fontes = [
  { arquivo: 'archivo-125-800.woff2', familia: 'Archivo:wdth,wght@125,800' },
  { arquivo: 'atkinson-next-400.woff2', familia: 'Atkinson+Hyperlegible+Next:wght@400', reserva: 'Atkinson+Hyperlegible:wght@400' },
  { arquivo: 'atkinson-next-700.woff2', familia: 'Atkinson+Hyperlegible+Next:wght@700', reserva: 'Atkinson+Hyperlegible:wght@700' },
];

async function urlLatin(familia) {
  const r = await fetch(G + familia, { headers: { 'User-Agent': UA } });
  if (!r.ok) return null;
  const bloco = (await r.text()).split('/* latin */')[1];
  return bloco?.match(/url\((https:[^)]+\.woff2)\)/)?.[1] ?? null;
}

await mkdir('public/fonts', { recursive: true });
for (const f of fontes) {
  let url = await urlLatin(f.familia);
  if (!url && f.reserva) {
    console.warn(`${f.familia} indisponível, usando ${f.reserva}`);
    url = await urlLatin(f.reserva);
  }
  if (!url) throw new Error(`Não achei woff2 latin para ${f.arquivo}`);
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  await writeFile(`public/fonts/${f.arquivo}`, buf);
  console.log(`${f.arquivo}: ${(buf.length / 1024).toFixed(1)} KB`);
}

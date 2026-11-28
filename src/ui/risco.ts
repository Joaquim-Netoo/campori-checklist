// Risco de caneta sobre o nome do item marcado: um traço levemente torto por linha de texto,
// desenhado como caneta (stroke-dashoffset) ao marcar; desmarcar apaga na hora.
// O traço de cada item é sempre o mesmo (aleatório com semente no id), para não "mudar" ao recarregar.
import { gsap } from 'gsap';

const NS = 'http://www.w3.org/2000/svg';
const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Gerador pseudoaleatório com semente (mulberry32) a partir do id do item. */
function sorteio(id: string, linha: number): () => number {
  let h = 2166136261 ^ linha;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Traço de mão: começa um pouco antes, termina um pouco depois, sobe ou desce de leve e ondula. */
function tracoDeCaneta(x0: number, x1: number, y: number, r: () => number): string {
  const ini = x0 - 2 - r() * 4;
  const fim = x1 + 2 + r() * 5;
  const inclinacao = (r() - 0.5) * 4;
  const y0 = y + (r() - 0.5) * 2;
  const y1 = y0 + inclinacao;
  const meio = (ini + fim) / 2;
  const c1x = ini + (meio - ini) * 0.55;
  const c2x = meio + (fim - meio) * 0.45;
  const onda = 1.2 + r() * 1.6;
  return `M${ini.toFixed(1)} ${y0.toFixed(1)} C${c1x.toFixed(1)} ${(y0 - onda).toFixed(1)}, ${c2x.toFixed(1)} ${(y1 + onda).toFixed(1)}, ${fim.toFixed(1)} ${y1.toFixed(1)}`;
}

export function apagarRisco(li: Element): void {
  li.querySelector('.item__risco')?.remove();
}

/** Risca o nome do item. `animar` só quando a pessoa acabou de marcar. */
export function riscar(li: HTMLElement, animar: boolean): void {
  apagarRisco(li);
  const linha = li.querySelector<HTMLElement>('.item__linha');
  const nome = li.querySelector<HTMLElement>('.item__nome');
  if (!linha || !nome) return;
  const caixa = linha.getBoundingClientRect();
  const linhas = [...nome.getClientRects()].filter((r) => r.width > 4);
  if (!linhas.length || caixa.width === 0) return;

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'item__risco');
  svg.setAttribute('aria-hidden', 'true');
  const tracos = linhas.map((r, i) => {
    const p = document.createElementNS(NS, 'path');
    const y = r.top - caixa.top + r.height * 0.56;
    p.setAttribute('d', tracoDeCaneta(r.left - caixa.left, r.right - caixa.left, y, sorteio(li.dataset.id ?? '', i)));
    svg.append(p);
    return p;
  });
  linha.append(svg);

  if (!animar || reduz()) return;
  tracos.forEach((p, i) => {
    const comprimento = p.getTotalLength();
    gsap.fromTo(
      p,
      { strokeDasharray: comprimento, strokeDashoffset: comprimento },
      // caneta: começa rápida e desacelera no fim; a linha seguinte começa quando a anterior termina
      { strokeDashoffset: 0, duration: Math.min(0.34, Math.max(0.16, comprimento / 900)), ease: 'power2.out', delay: 0.06 + i * 0.16 },
    );
  });
}

/** Redesenha os riscos dos itens resolvidos (depois de renderizar, trocar de aba, carregar fontes ou redimensionar). */
export function riscarTodos(raiz: ParentNode = document): void {
  raiz.querySelectorAll<HTMLElement>('.item').forEach((li) => {
    if (li.dataset.marca) riscar(li, false);
    else apagarRisco(li);
  });
}

let pendente = 0;
/** Mantém os riscos no lugar quando a largura muda (as linhas do texto quebram em outro ponto). */
export function vigiarRiscos(): void {
  const refazer = () => {
    cancelAnimationFrame(pendente);
    pendente = requestAnimationFrame(() => riscarTodos());
  };
  document.fonts?.ready.then(refazer);
  let largura = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === largura) return; // barra do navegador no celular mexe só na altura
    largura = innerWidth;
    refazer();
  });
}

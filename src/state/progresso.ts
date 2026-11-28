import type { Item } from '../data/checklist';
import type { Estado } from './estado';

export type Faixa = 'vermelho' | 'amarelo' | 'azul' | 'completo';

export interface Progresso {
  total: number;
  resolvidos: number;
  pct: number;
  faixa: Faixa;
}

export function faixaDe(pct: number): Faixa {
  if (pct >= 100) return 'completo';
  if (pct > 75) return 'azul';
  if (pct > 25) return 'amarelo';
  return 'vermelho';
}

export function calcular(itens: Item[], estado: Estado): Progresso {
  const total = itens.length;
  const resolvidos = itens.filter((i) => estado[i.id]).length;
  // floor: 100% só quando tudo está resolvido
  const pct = total === 0 ? 0 : Math.floor((resolvidos * 100) / total);
  return { total, resolvidos, pct, faixa: faixaDe(pct) };
}

export const deveCelebrar = (antes: number, depois: number) => antes < 100 && depois === 100;

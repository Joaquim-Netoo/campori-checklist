import type { Aba, Item } from '../data/checklist';

export type Marca = 'marcado' | 'nao-preciso';
export type Estado = Record<string, Marca>;
export type Armazem = Pick<Storage, 'getItem' | 'setItem'>;

export const chave = (aba: Aba) => `checklist-campori-v1-${aba}`;

/** localStorage se existir e aceitar escrita; senão null (a página funciona, só não lembra). */
export function armazemSeguro(): Armazem | null {
  try {
    const s = window.localStorage;
    s.setItem('__teste', '1');
    s.removeItem('__teste');
    return s;
  } catch {
    return null;
  }
}

export function carregar(aba: Aba, itensDaAba: Item[], s: Armazem | null): Estado {
  if (!s) return {};
  let bruto: unknown;
  try {
    bruto = JSON.parse(s.getItem(chave(aba)) ?? '{}');
  } catch {
    return {};
  }
  if (!bruto || typeof bruto !== 'object') return {};
  const porId = new Map(itensDaAba.map((i) => [i.id, i]));
  const estado: Estado = {};
  for (const [id, valor] of Object.entries(bruto as Record<string, unknown>)) {
    const item = porId.get(id);
    if (!item) continue;
    if (valor === 'marcado') estado[id] = 'marcado';
    else if (valor === 'nao-preciso' && item.opcional) estado[id] = 'nao-preciso';
  }
  return estado;
}

export function salvar(aba: Aba, estado: Estado, s: Armazem | null): void {
  if (!s) return;
  try {
    s.setItem(chave(aba), JSON.stringify(estado));
  } catch {
    /* cheio ou bloqueado: segue sem salvar */
  }
}

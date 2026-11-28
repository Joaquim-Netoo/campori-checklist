import type { Aba } from '../data/checklist';
import type { Armazem } from './estado';

export const CHAVE_ABA = 'checklist-campori-v1-aba';

export function abaDoHash(hash: string): Aba | null {
  const h = hash.replace(/^#/, '');
  return h === 'meninos' || h === 'meninas' ? h : null;
}

export function abaInicial(hash: string, s: Armazem | null): Aba {
  const doHash = abaDoHash(hash);
  if (doHash) return doHash;
  try {
    const salva = s?.getItem(CHAVE_ABA);
    if (salva === 'meninos' || salva === 'meninas') return salva;
  } catch {
    /* ignora */
  }
  return 'meninos';
}

export function salvarAba(aba: Aba, s: Armazem | null): void {
  try {
    s?.setItem(CHAVE_ABA, aba);
  } catch {
    /* ignora */
  }
}

export function linkDaAba(aba: Aba): string {
  return `${location.origin}${location.pathname}#${aba}`;
}

export function linkWhatsApp(link: string): string {
  return 'https://wa.me/?text=' + encodeURIComponent(`Checklist da viagem ao Campori: ${link}`);
}

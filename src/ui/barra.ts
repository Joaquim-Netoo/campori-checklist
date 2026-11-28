import type { Progresso } from '../state/progresso';
import { contarPct } from './animacoes';

export function atualizarBarra(p: Progresso): void {
  const barra = document.querySelector<HTMLElement>('.barra')!;
  const trilha = barra.querySelector<HTMLElement>('.barra__trilha')!;
  const completo = p.faixa === 'completo';
  barra.dataset.faixa = p.faixa;
  trilha.setAttribute('aria-valuenow', String(p.pct));
  trilha.setAttribute(
    'aria-valuetext',
    completo ? `Completo, ${p.total} de ${p.total} itens` : `${p.pct}%, ${p.resolvidos} de ${p.total} itens`,
  );
  barra.querySelector<HTMLElement>('.barra__cheio')!.style.transform = `scaleX(${p.total ? p.resolvidos / p.total : 0})`;
  contarPct(barra.querySelector<HTMLElement>('.barra__pct')!, p.pct, completo);
  barra.querySelector('.barra__conta')!.textContent = `${p.resolvidos} de ${p.total} itens`;
  barra.querySelector<HTMLElement>('.barra__selo')!.hidden = !completo;
  barra.querySelector<HTMLElement>('.barra__ver')!.hidden = !completo;
}

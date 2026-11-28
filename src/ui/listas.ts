import { grupos, itensDaLista, itensUnidade, listas, type Item, type Lista } from '../data/checklist';
import type { Estado, Marca } from '../state/estado';

const ENTIDADES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ENTIDADES[c]);
/** Escapa e transforma **palavra** em negrito (destaque escrito no arquivo de dados). */
const comDestaque = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

function itemHTML(i: Item, marca: Marca | undefined): string {
  const id = `item-${i.id}`;
  const obs = i.obs ? `<span class="item__obs">${esc(i.obs)}</span>` : '';
  const opcional = i.opcional ? ` <span class="item__opcional">(opcional)</span>` : '';
  const naoPreciso = i.opcional
    ? `<button type="button" class="item__nao" data-nao="${i.id}" aria-pressed="${marca === 'nao-preciso'}">Não preciso</button>`
    : '';
  const qtd = i.qtd === null
    ? `<span class="item__qtd item__qtd--vazia" aria-hidden="true">–</span>`
    : `<span class="item__qtd num">${i.qtd}</span>`;
  return `<li class="item" data-id="${i.id}" data-marca="${marca ?? ''}">
  <input class="item__check vh" type="checkbox" id="${id}" data-item="${i.id}"${marca === 'marcado' ? ' checked' : ''}>
  <label class="item__linha" for="${id}">
    ${qtd}
    <span class="item__texto"><span class="item__nome">${comDestaque(i.texto)}</span>${opcional}${obs}</span>
    <span class="item__caixa" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
  </label>${naoPreciso}
</li>`;
}

export function renderLista(lista: Lista, daAba: Item[], estado: Estado): void {
  const alvo = document.querySelector<HTMLElement>(`[data-lista="${lista}"]`)!;
  alvo.innerHTML = listas[lista]
    .map((secao, n) => {
      const doGrupo = daAba.filter((i) => i.secao === secao);
      const g = grupos[secao];
      // o primeiro grupo da Mochila não repete o título "Mochila"
      const cabeca = lista === 'mochila' && n === 0
        ? ''
        : `<div class="grupo__cabeca"><h3 class="grupo__titulo">${esc(g.titulo)}</h3><span class="grupo__conta num" data-conta-grupo="${secao}"></span></div>${
            g.aviso ? `<p class="grupo__aviso">${esc(g.aviso)}</p>` : ''
          }`;
      return `<div class="grupo grupo--${secao}">${cabeca}<ul class="itens">${doGrupo.map((i) => itemHTML(i, estado[i.id])).join('')}</ul></div>`;
    })
    .join('');
}

export function renderUnidade(): void {
  document.querySelector('.unidade')!.innerHTML = `
    <div class="unidade__cabeca"><h3 id="t-unidade" class="grupo__titulo">Itens da unidade</h3>
    <span class="unidade__selo">Responsabilidade do conselheiro</span></div>
    <p class="unidade__texto">O conselheiro da unidade organiza quem leva.</p>
    <ul class="unidade__lista">${itensUnidade.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
}

const completas = new Map<string, boolean>();

/** Atualiza "X de Y" das listas e grupos e o selo "Pronta" (pulso só quando acabou de completar). */
export function atualizarContadores(daAba: Item[], estado: Estado, interativo: boolean): void {
  for (const lista of ['mochila', 'mala'] as const) {
    const doLista = itensDaLista(lista, daAba);
    const feitos = doLista.filter((i) => estado[i.id]).length;
    document.querySelector(`[data-conta="${lista}"]`)!.textContent = `${feitos} de ${doLista.length}`;
    const pronta = feitos === doLista.length;
    const selo = document.querySelector<HTMLElement>(`[data-pronta="${lista}"]`)!;
    selo.hidden = !pronta;
    selo.classList.toggle('pulsa', interativo && pronta && completas.get(lista) === false);
    completas.set(lista, pronta);
  }
  document.querySelectorAll<HTMLElement>('[data-conta-grupo]').forEach((el) => {
    const doGrupo = daAba.filter((i) => i.secao === el.dataset.contaGrupo);
    el.textContent = `${doGrupo.filter((i) => estado[i.id]).length} de ${doGrupo.length}`;
  });
}

export function zerarMemoriaDeCompletas(): void {
  completas.clear();
}

export function atualizarItem(id: string, marca: Marca | undefined): void {
  const li = document.querySelector<HTMLElement>(`.item[data-id="${id}"]`);
  if (!li) return;
  li.dataset.marca = marca ?? '';
  li.querySelector<HTMLInputElement>('.item__check')!.checked = marca === 'marcado';
  li.querySelector('.item__nao')?.setAttribute('aria-pressed', String(marca === 'nao-preciso'));
}

import './styles/tokens.css';
import './styles/base.css';
import './styles/componentes.css';
import './styles/print.css';
import { itensDaAba, type Aba, type Item } from './data/checklist';
import { armazemSeguro, carregar, salvar, type Estado, type Marca } from './state/estado';
import { calcular, deveCelebrar } from './state/progresso';
import { abaDoHash, abaInicial, salvarAba } from './state/aba';
import { atualizarContadores, atualizarItem, renderLista, renderUnidade, zerarMemoriaDeCompletas } from './ui/listas';
import { renderCamisetas } from './ui/camisetas';
import { atualizarBarra } from './ui/barra';
import { atualizarLinks, iniciarAcoes } from './ui/acoes';
import { abrirConclusao } from './celebration/conclusao';
import { iniciarAnimacoes, recalcularGatilhos } from './ui/animacoes';
import { apagarRisco, riscar, riscarTodos, vigiarRiscos } from './ui/risco';

const armazem = armazemSeguro();
const reduz = matchMedia('(prefers-reduced-motion: reduce)');
let aba: Aba = abaInicial(location.hash, armazem);
let itens: Item[] = [];
let estado: Estado = {};
let pctAnterior = 0;

function montarAba(): void {
  itens = itensDaAba(aba);
  estado = carregar(aba, itens, armazem);
  renderLista('mochila', itens, estado);
  renderLista('mala', itens, estado);
  riscarTodos();
  zerarMemoriaDeCompletas();
  document.querySelectorAll<HTMLButtonElement>('.aba').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.aba === aba)));
  atualizarLinks(aba);
  atualizar(false);
}

function atualizar(interativo: boolean): void {
  const p = calcular(itens, estado);
  atualizarBarra(p);
  atualizarContadores(itens, estado, interativo);
  if (interativo && deveCelebrar(pctAnterior, p.pct)) abrirConclusao(document.activeElement as HTMLElement | null);
  pctAnterior = p.pct;
}

function marcar(id: string, marca: Marca | undefined): void {
  if (marca) estado[id] = marca;
  else delete estado[id];
  salvar(aba, estado, armazem);
  atualizarItem(id, marca);
  const li = document.querySelector<HTMLElement>(`.item[data-id="${id}"]`);
  if (li) {
    if (marca) riscar(li, true); // caneta passa sobre o nome
    else apagarRisco(li); // desmarcar é instantâneo
  }
  atualizar(true);
}

async function trocarAba(nova: Aba): Promise<void> {
  if (nova === aba) return;
  const conteudo = document.querySelector<HTMLElement>('.conteudo')!;
  conteudo.classList.add('is-trocando');
  if (!reduz.matches) await new Promise((r) => setTimeout(r, 150));
  aba = nova;
  salvarAba(aba, armazem);
  history.replaceState(null, '', `#${aba}`);
  montarAba();
  conteudo.classList.remove('is-trocando');
  recalcularGatilhos();
}

document.addEventListener('change', (e) => {
  const alvo = e.target as HTMLInputElement;
  if (alvo.matches('.item__check')) marcar(alvo.dataset.item!, alvo.checked ? 'marcado' : undefined);
});

document.addEventListener('click', (e) => {
  const alvo = e.target as HTMLElement;
  const nao = alvo.closest<HTMLButtonElement>('.item__nao');
  if (nao) marcar(nao.dataset.nao!, estado[nao.dataset.nao!] === 'nao-preciso' ? undefined : 'nao-preciso');
  const botaoAba = alvo.closest<HTMLButtonElement>('.aba');
  if (botaoAba) void trocarAba(botaoAba.dataset.aba as Aba);
  const ver = alvo.closest<HTMLButtonElement>('.barra__ver');
  if (ver) abrirConclusao(ver);
});

addEventListener('hashchange', () => {
  const doHash = abaDoHash(location.hash);
  if (doHash) void trocarAba(doHash);
});

renderCamisetas();
renderUnidade();
iniciarAcoes({
  desmarcarTudo: () => {
    estado = {};
    salvar(aba, estado, armazem);
    montarAba();
  },
});
salvarAba(aba, armazem);
if (!abaDoHash(location.hash)) history.replaceState(null, '', `#${aba}`);
montarAba();
vigiarRiscos();
void iniciarAnimacoes();

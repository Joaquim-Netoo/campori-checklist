// Animações com GSAP: abertura com a logo, entrada do topo e uma entrada por seção ao rolar.
// Regras: só transform e opacity, cada seção anima uma vez, e "reduzir movimento" desliga o deslocamento.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const CHAVE_ABERTURA = 'campori-abertura-vista';
const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const LIMPAR = 'transform,opacity';

export async function iniciarAnimacoes(): Promise<void> {
  const abertura = document.querySelector<HTMLElement>('.abertura');
  const mostrar = !!abertura && getComputedStyle(abertura).display !== 'none';
  if (abertura && mostrar) {
    // fica pelo menos ~0,9 s (a logo é vista) e no máximo 2,5 s (ninguém espera à toa)
    const minimo = esperar(Math.max(0, 900 - performance.now()));
    await Promise.race([Promise.all([document.fonts.ready, minimo]), esperar(2500)]);
    try {
      sessionStorage.setItem(CHAVE_ABERTURA, '1');
    } catch {
      /* sem storage: mostra de novo na próxima vez, sem problema */
    }
    await sairAbertura(abertura);
  } else {
    abertura?.remove();
    // sem abertura a página já foi pintada: só anima o que ainda está abaixo da tela (nada pisca)
    if (!reduz()) revelarAoRolar(true);
  }
}

function sairAbertura(el: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    const fim = () => {
      el.remove();
      resolve();
    };
    el.classList.add('saindo'); // desliga o pisca-pisca em CSS para o GSAP assumir
    if (reduz()) {
      gsap.to(el, { opacity: 0, duration: 0.2, ease: 'power1.out', onComplete: fim });
      return;
    }
    gsap
      .timeline({ onComplete: resolve })
      // os 12 dias acendem de vez: a viagem está carregada
      .to(el.querySelectorAll('.abertura__dias i'), { opacity: 1, duration: 0.12, stagger: 0.025, ease: 'power1.out' })
      .to(el.querySelector('.abertura__conteudo'), { scale: 0.96, opacity: 0, duration: 0.25, ease: 'power2.out' }, '+=0.12')
      // as entradas por seção nascem ainda cobertas; as que já estão na tela tocam enquanto a cortina sobe
      .add(() => revelarAoRolar(false))
      // a tela sobe como uma cortina (movimento na tela: ease-in-out)
      .to(el, { yPercent: -100, duration: 0.55, ease: 'power3.inOut', onComplete: () => el.remove() }, '-=0.08')
      .add(entradaTopo(), '-=0.3');
  });
}

/** A etiqueta entra balançando presa pelo furo; depois os dias, o letreiro e a barra. */
function entradaTopo(): gsap.core.Timeline {
  const furo = document.querySelector<HTMLElement>('.etiqueta__furo');
  const origem = furo ? `${furo.offsetLeft + furo.offsetWidth / 2}px ${furo.offsetTop + furo.offsetHeight / 2}px` : '30px 40px';
  return gsap
    .timeline({ defaults: { ease: 'power3.out', clearProps: LIMPAR } })
    .from('.etiqueta', { rotation: -7, y: -30, opacity: 0, duration: 0.9, transformOrigin: origem, ease: 'elastic.out(1, 0.55)' })
    .from('.dias__blocos i', { scale: 0.4, opacity: 0, duration: 0.3, stagger: 0.035, ease: 'back.out(2)' }, '-=0.55')
    .from('.letreiro > *', { x: -24, opacity: 0, duration: 0.45, stagger: 0.08 }, '-=0.6')
    .from('.topo__saida', { y: 10, opacity: 0, duration: 0.35 }, '-=0.3')
    .from('.painel', { y: -12, opacity: 0, duration: 0.35 }, '-=0.3');
}

/** Uma entrada por seção, disparada uma vez quando ela chega na tela. */
function revelarAoRolar(soAbaixoDaTela: boolean): void {
  const base = { ease: 'power3.out', clearProps: LIMPAR };
  const gatilho = (alvo: Element) => ({ trigger: alvo, start: 'top 88%', once: true });
  const pode = (alvo: Element | null): alvo is Element =>
    !!alvo && (!soAbaixoDaTela || alvo.getBoundingClientRect().top > innerHeight * 0.88);

  document.querySelectorAll<HTMLElement>('.folha').forEach((folha) => {
    if (!pode(folha)) return;
    gsap
      .timeline({ scrollTrigger: gatilho(folha) })
      .from(folha.querySelector('.folha__titulo'), { yPercent: 45, opacity: 0, duration: 0.55, ...base })
      .from(folha.querySelectorAll('.folha__cabeca > :not(.folha__titulo):not([hidden]), .folha__sub'), { y: 10, opacity: 0, duration: 0.3, stagger: 0.05, ...base }, '-=0.3')
      .from(folha.querySelectorAll('.grupo__cabeca, .item, .unidade'), { y: 14, opacity: 0, duration: 0.35, stagger: 0.022, ...base }, '-=0.15');
  });

  const camisetas = document.querySelector('.camisetas');
  if (pode(camisetas)) {
    gsap
      .timeline({ scrollTrigger: gatilho(camisetas) })
      .from(camisetas.querySelectorAll('.camisetas__titulo, .camisetas__selo'), { y: 16, opacity: 0, duration: 0.4, stagger: 0.08, ...base })
      .from(camisetas.querySelectorAll('.tiquete'), { y: 28, opacity: 0, duration: 0.5, stagger: 0.12, ...base }, '-=0.2')
      .from(camisetas.querySelectorAll('.passo'), { x: -10, opacity: 0, duration: 0.3, stagger: 0.04, ...base }, '-=0.35');
  }

  const acoes = document.querySelector('.acoes');
  if (pode(acoes)) {
    gsap.from(acoes.querySelectorAll('.botao'), { y: 14, opacity: 0, duration: 0.35, stagger: 0.06, scrollTrigger: gatilho(acoes), ...base });
  }
}

/** Depois de trocar de aba a altura muda: recalcula onde cada seção começa. */
export function recalcularGatilhos(): void {
  ScrollTrigger.refresh();
}

/** O número da barra conta até o valor novo (retorno de que a marcação entrou). */
let pctMostrado = 0;
let tweenPct: gsap.core.Tween | null = null;
export function contarPct(el: HTMLElement, alvo: number, completo: boolean): void {
  tweenPct?.kill();
  if (completo) {
    pctMostrado = 100;
    el.textContent = 'Completo';
    return;
  }
  if (reduz() || pctMostrado === alvo) {
    pctMostrado = alvo;
    el.textContent = `${alvo}%`;
    return;
  }
  const estado = { v: pctMostrado };
  tweenPct = gsap.to(estado, {
    v: alvo,
    duration: 0.3,
    ease: 'power2.out',
    onUpdate: () => {
      pctMostrado = Math.round(estado.v);
      el.textContent = `${pctMostrado}%`;
    },
  });
}

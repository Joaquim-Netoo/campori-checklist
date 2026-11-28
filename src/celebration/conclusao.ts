import type { Cena } from './mala3d';

function temWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function abrirConclusao(origem: HTMLElement | null): void {
  const dlg = document.querySelector<HTMLDialogElement>('#conclusao')!;
  if (dlg.open) return;
  const palco = dlg.querySelector<HTMLElement>('.conclusao__palco')!;
  const fallback = dlg.querySelector<SVGElement>('.conclusao__fallback')!;
  const voltar = dlg.querySelector<HTMLButtonElement>('.conclusao__voltar')!;
  let cena: Cena | null = null;
  let fechado = false;

  // o texto já aparece; o 3D chega quando carregar
  dlg.showModal();
  voltar.focus();

  const usarFallback = () => {
    if (!fechado) fallback.removeAttribute('hidden');
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !temWebGL()) {
    usarFallback();
  } else {
    import('./mala3d')
      .then((m) => {
        if (fechado) return;
        cena = m.criarCena(palco, { celular: matchMedia('(max-width: 767px)').matches });
        void cena.tocar();
      })
      .catch(usarFallback);
  }

  const fechar = () => dlg.close();
  voltar.addEventListener('click', fechar);
  dlg.addEventListener(
    'close',
    () => {
      fechado = true;
      voltar.removeEventListener('click', fechar);
      cena?.destruir();
      cena = null;
      fallback.setAttribute('hidden', '');
      (origem?.isConnected ? origem : document.querySelector<HTMLElement>('.barra__ver'))?.focus();
    },
    { once: true },
  );
}

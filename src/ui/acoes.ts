import type { Aba } from '../data/checklist';
import { linkDaAba, linkWhatsApp } from '../state/aba';

let abaAtual: Aba = 'meninos';

export function atualizarLinks(aba: Aba): void {
  abaAtual = aba;
  document.querySelector<HTMLAnchorElement>('[data-whatsapp]')!.href = linkWhatsApp(linkDaAba(aba));
}

async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const area = Object.assign(document.createElement('textarea'), { value: texto });
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

export function iniciarAcoes(opts: { desmarcarTudo: () => void }): void {
  const retorno = document.querySelector<HTMLElement>('.acoes__retorno')!;
  const dialogo = document.querySelector<HTMLDialogElement>('#confirmar')!;
  const abrir = document.querySelector<HTMLButtonElement>('[data-desmarcar]')!;
  let limpar = 0;

  document.querySelector('[data-copiar]')!.addEventListener('click', async () => {
    const ok = await copiar(linkDaAba(abaAtual));
    retorno.textContent = ok ? 'Link copiado' : 'Não deu para copiar. Copie da barra de endereço.';
    clearTimeout(limpar);
    limpar = window.setTimeout(() => (retorno.textContent = ''), 2500);
  });

  abrir.addEventListener('click', () => {
    dialogo.showModal();
    dialogo.querySelector<HTMLButtonElement>('[data-cancelar]')!.focus();
  });
  dialogo.querySelector('[data-cancelar]')!.addEventListener('click', () => dialogo.close());
  dialogo.querySelector('[data-confirmar]')!.addEventListener('click', () => {
    opts.desmarcarTudo();
    dialogo.close();
  });
  dialogo.addEventListener('close', () => abrir.focus());
}

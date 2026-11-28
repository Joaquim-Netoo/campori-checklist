import { camisetas, nomesCamiseta } from '../data/camisetas';
import { esc } from './listas';

export function renderCamisetas(): void {
  document.querySelector('.camisetas')!.innerHTML = `
    <div class="camisetas__cabeca">
      <h2 id="t-camisetas" class="camisetas__titulo">Qual camiseta usar no ônibus</h2>
      <span class="camisetas__selo">Sugestão da diretoria</span>
    </div>
    <div class="camisetas__trechos">
      ${camisetas
        .map(
          (t) => `
        <div class="tiquete">
          <h3 class="tiquete__titulo"><svg class="ico" aria-hidden="true"><use href="#i-onibus"/></svg>${esc(t.titulo)}</h3>
          <ol class="tiquete__passos">
            ${t.passos
              .map(
                (p) => `
              <li class="passo">
                <span class="passo__cor passo__cor--${p.camiseta ?? 'nenhuma'}" aria-hidden="true"></span>
                <span class="passo__texto">${esc(p.texto)}${p.camiseta ? `<span class="vh"> (camiseta ${nomesCamiseta[p.camiseta]})</span>` : ''}${
                  p.obs ? `<span class="item__obs">${esc(p.obs)}</span>` : ''
                }</span>
              </li>`,
              )
              .join('')}
          </ol>
        </div>`,
        )
        .join('')}
    </div>
    <ul class="legenda" aria-label="Cores das camisetas">
      <li><span class="passo__cor passo__cor--escudeiros"></span>Escudeiros</li>
      <li><span class="passo__cor passo__cor--especial"></span>Especial</li>
      <li><span class="passo__cor passo__cor--campo"></span>Campo</li>
    </ul>`;
}

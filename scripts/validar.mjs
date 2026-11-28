// scripts/validar.mjs: node scripts/validar.mjs [url]   (usar contra `npm run build && npm run preview`)
import { chromium } from 'playwright-core';

const url = process.argv[2] ?? 'http://localhost:4180/';
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let falhas = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? 'OK   ' : 'FALHA'} ${msg}`);
  if (!cond) falhas++;
};

async function nova(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, ...opts });
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && erros.push(`${r.status()} ${r.url()}`));
  return { ctx, page, erros };
}
const faixa = (page) => page.locator('.barra').getAttribute('data-faixa');
const pct = (page) => page.locator('.barra__trilha').getAttribute('aria-valuenow');
const aberto = (page, sel) => page.locator(sel).evaluate((d) => d.open);
async function marcarN(page, n) {
  for (let i = 0; i < n; i++) await page.locator('.item__check:not(:checked)').first().check({ force: true });
}
async function trocar(page, aba) {
  await page.locator(`.aba[data-aba="${aba}"]`).click();
  await page.waitForTimeout(300);
}

// 1. Conteúdo, aba pela URL
{
  const { ctx, page, erros } = await nova();
  await page.goto(url + '#meninas');
  await page.locator('.abertura').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  ok((await page.locator('.aba[data-aba="meninas"]').getAttribute('aria-pressed')) === 'true', '#meninas abre na aba certa');
  ok((await page.locator('.item').count()) === 47, 'meninas tem 47 itens com checkbox');
  ok((await page.locator('.item[data-id="volta-bermuda"] .item__obs').textContent()) === 'Para a hora da piscina', 'bermuda das meninas para a piscina');
  ok((await page.locator('.item__texto', { hasText: /^Calcinhas/ }).count()) === 2, 'calcinhas na mochila e na mala');
  ok((await page.locator('.item[data-id="mochila-calcinhas"] .item__qtd').textContent()) === '5', '5 calcinhas na mochila');
  ok((await page.locator('.item__texto', { hasText: /^Maiô/ }).count()) === 1, 'maiô na volta');
  ok((await page.locator('.item[data-id="roupas-sapatilha"] .item__obs').textContent()) === 'Não esquecer a meia branca', 'sapatilha com observação');
  await trocar(page, 'meninos');
  ok((await page.locator('.item').count()) === 43, 'meninos tem 43 itens com checkbox');
  ok((await page.locator('.item[data-id="volta-bermuda"]').count()) === 0, 'bermuda só na aba das meninas');
  ok((await page.locator('.grupo--onibus .item').count()) === 2 && (await page.locator('.grupo--pessoais .item__texto', { hasText: /^Bíblia/ }).count()) === 1, 'grupos "Para o ônibus" e "Itens pessoais"');
  ok((await page.locator('.item[data-id="mochila-cuecas"] .item__qtd').textContent()) === '5', '5 cuecas na mochila');
  ok((await page.locator('.item[data-id="mochila-alcool"]').count()) === 0 && (await page.locator('.item[data-id="mochila-lenco-umedecido"] strong').textContent()) === 'Pacote', 'álcool 70 junto do lenço, com "Pacote" em destaque');
  ok(page.url().endsWith('#meninos'), 'URL muda para #meninos');
  ok((await page.locator('.unidade').count()) === 1 && (await page.locator('.unidade input').count()) === 0, 'unidade é informativa, sem checkbox');
  ok((await page.locator('h1').count()) === 1, 'um único h1');
  ok((await page.getByText('2 de janeiro de 2027').count()) === 1, 'data aparece uma vez só');

  // 2. Faixas de cor (43 itens: 11→25%, 12→27%, 32→74%, 33→76%)
  await marcarN(page, 11);
  ok((await faixa(page)) === 'vermelho', `25% vermelho (${await pct(page)}%)`);
  await marcarN(page, 1);
  ok((await faixa(page)) === 'amarelo', `27% amarelo (${await pct(page)}%)`);
  await marcarN(page, 20);
  ok((await faixa(page)) === 'amarelo', `74% amarelo (${await pct(page)}%)`);
  await marcarN(page, 1);
  ok((await faixa(page)) === 'azul', `76% azul (${await pct(page)}%)`);
  ok((await page.locator('[data-conta="mochila"]').textContent()) === '18 de 18', 'contador da mochila no título');
  ok(await page.locator('[data-pronta="mochila"]').isVisible(), 'selo "Pronta" na mochila completa');

  // 3. Persistência e independência das abas
  await page.reload();
  ok((await page.locator('.item__check:checked').count()) === 33, 'recarregar mantém 33 marcados');
  ok((await page.locator('.item .item__risco').count()) === 33, 'os 33 itens marcados aparecem riscados depois de recarregar');
  const kit = page.locator('.item[data-id="mochila-kit-higiene"]');
  ok((await kit.locator('.item__risco path').count()) === (await kit.locator('.item__nome').evaluate((n) => [...n.getClientRects()].filter((r) => r.width > 4).length)), 'nome em duas linhas leva um risco por linha');
  await page.locator('.item[data-id="mochila-calcas"] .item__check').uncheck({ force: true });
  ok((await page.locator('.item[data-id="mochila-calcas"] .item__risco').count()) === 0, 'desmarcar apaga o risco na hora');
  await page.locator('.item[data-id="mochila-calcas"] .item__check').check({ force: true });
  ok((await page.locator('.item[data-id="mochila-calcas"] .item__risco path').count()) === 1, 'marcar risca o nome com a caneta');
  ok((await page.locator('.folha').first().evaluate((f) => getComputedStyle(f).backgroundImage)).includes('papel'), 'folha com textura de papel amassado');
  await trocar(page, 'meninas');
  ok((await page.locator('.item__check:checked').count()) === 0, 'meninas tem progresso próprio');
  await trocar(page, 'meninos');
  ok((await page.locator('.item__check:checked').count()) === 33, 'voltar para meninos mantém o progresso');

  // 4. Não preciso + 100% + conclusão
  // remédios estava marcado: troca para "Não preciso" (continua resolvido)
  await page.locator('.item__nao').click();
  ok((await page.locator('.item[data-id="mochila-remedios"]').getAttribute('data-marca')) === 'nao-preciso', '"Não preciso" marca remédios');
  ok(!(await page.locator('.item[data-id="mochila-remedios"] .item__check').isChecked()), '"Não preciso" desmarca o checkbox');
  ok((await page.locator('.barra__conta').textContent()) === '33 de 43 itens', '"Não preciso" conta como resolvido');
  const outros = page.locator('.item:not([data-id="mochila-remedios"]) .item__check:not(:checked)');
  const faltam = await outros.count();
  for (let i = 0; i < faltam - 1; i++) await outros.first().check({ force: true });
  ok((await faixa(page)) === 'azul', `97% azul (${await pct(page)}%)`);
  await outros.first().check({ force: true });
  ok((await faixa(page)) === 'completo', '100% completo');
  ok((await page.locator('.barra__pct').textContent()) === 'Completo', 'texto "Completo" na barra');
  ok(await aberto(page, '#conclusao'), 'conclusão abre em 100%');
  ok(await page.getByText('Checklist completo').isVisible(), 'texto de conclusão visível já');
  await page.waitForSelector('.conclusao__palco canvas', { timeout: 10000 }).catch(() => {});
  ok((await page.locator('.conclusao__palco canvas').count()) === 1, 'canvas 3D montado');
  ok(await page.evaluate(() => document.activeElement?.classList.contains('conclusao__voltar')), 'foco vai para "Voltar para a lista"');
  await page.waitForTimeout(1800);
  await page.keyboard.press('Escape');
  ok(!(await aberto(page, '#conclusao')), 'Esc fecha a conclusão');
  ok((await page.locator('.conclusao__palco canvas').count()) === 0, 'canvas liberado ao fechar');
  await page.reload();
  await page.waitForTimeout(600);
  ok(!(await aberto(page, '#conclusao')), 'recarregar em 100% não dispara a animação');
  ok(await page.locator('.barra__ver').isVisible(), 'botão "Ver a mala fechando" visível');
  await page.locator('.barra__ver').click();
  ok(await aberto(page, '#conclusao'), '"Ver a mala fechando" abre a conclusão');
  await page.locator('.conclusao__voltar').click();
  ok(!(await aberto(page, '#conclusao')), '"Voltar para a lista" fecha');

  // 5. Desmarcar tudo com confirmação na página
  await page.locator('[data-desmarcar]').click();
  ok(await aberto(page, '#confirmar'), 'confirmação abre na página');
  await page.locator('[data-cancelar]').click();
  ok((await page.locator('.item__check:checked').count()) > 0, 'Cancelar não apaga nada');
  await page.locator('[data-desmarcar]').click();
  await page.locator('[data-confirmar]').click();
  ok((await page.locator('.item__check:checked').count()) === 0 && (await faixa(page)) === 'vermelho', 'Desmarcar zera a aba');
  ok((await page.locator('.item__risco').count()) === 0, 'Desmarcar tudo apaga todos os riscos');
  ok(await page.evaluate(() => document.activeElement?.matches('[data-desmarcar]')), 'foco volta para "Desmarcar tudo"');

  // 6. WhatsApp e copiar
  const wa = await page.locator('[data-whatsapp]').getAttribute('href');
  ok(wa.startsWith('https://wa.me/?text=') && decodeURIComponent(wa).includes('Checklist da viagem ao Campori: ') && decodeURIComponent(wa).endsWith('#meninos'), 'link do WhatsApp com o texto e a aba');
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.locator('[data-copiar]').click();
  await page.waitForTimeout(200);
  ok((await page.locator('.acoes__retorno').textContent()) === 'Link copiado', 'retorno "Link copiado"');
  ok((await page.evaluate(() => navigator.clipboard.readText())).endsWith('#meninos'), 'link copiado é o da aba');

  // 7. Barra acessível e sem scroll horizontal
  const trilha = page.locator('.barra__trilha');
  ok((await trilha.getAttribute('role')) === 'progressbar' && (await trilha.getAttribute('aria-valuemax')) === '100', 'progressbar com aria');
  ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'sem scroll horizontal em 390');
  ok(erros.length === 0, `sem erros no console e na rede ${erros.join(' | ')}`);
  await ctx.close();
}

// 8. Reduced motion → SVG estático
{
  const { ctx, page } = await nova({ reducedMotion: 'reduce' });
  await page.goto(url + '#meninos');
  await page.locator('.abertura').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  await marcarN(page, 43);
  await page.waitForTimeout(400);
  ok(await page.locator('.conclusao__fallback').isVisible(), 'reduced motion mostra a mala em SVG');
  ok((await page.locator('.conclusao__palco canvas').count()) === 0, 'reduced motion não carrega o 3D');
  await ctx.close();
}

// 9. Chunk 3D bloqueado → SVG estático
{
  const { ctx, page } = await nova();
  await page.route(/mala3d.*\.js/, (r) => r.abort());
  await page.goto(url + '#meninos');
  await page.locator('.abertura').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  await marcarN(page, 43);
  await page.waitForTimeout(1000);
  ok(await page.locator('.conclusao__fallback').isVisible(), 'chunk 3D bloqueado mostra a mala em SVG');
  await ctx.close();
}

// 10. 3D não vem no carregamento inicial
{
  const { ctx, page } = await nova();
  const pedidos = [];
  page.on('request', (r) => pedidos.push(r.url()));
  await page.goto(url + '#meninos', { waitUntil: 'networkidle' });
  await page.locator('.abertura').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  ok(!pedidos.some((u) => /mala3d/.test(u)), 'o 3D (three) não carrega no início');
  ok(!pedidos.some((u) => !u.startsWith(url) && !u.startsWith('data:')), 'nenhuma dependência externa (sem CDN)');
  await ctx.close();
}

// 11. Teclado: Tab chega nas abas e nos itens; Espaço marca
{
  const { ctx, page } = await nova();
  await page.goto(url + '#meninos');
  await page.locator('.abertura').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.activeElement?.matches('.aba[data-aba="meninos"]')), 'Tab 1: aba Meninos');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.activeElement?.classList.contains('item__check')), 'Tab 3: primeiro item');
  await page.keyboard.press('Space');
  ok((await page.locator('.item__check:checked').count()) === 1, 'Espaço marca o item');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  ok((await page.locator('.aba[data-aba="meninas"]').getAttribute('aria-pressed')) === 'true', 'Enter troca de aba');
  await ctx.close();
}

// 12. Sem localStorage: a página funciona
{
  const { ctx, page, erros } = await nova();
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } }));
  await page.goto(url + '#meninos');
  await page.locator('.abertura').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  await marcarN(page, 3);
  ok((await page.locator('.barra__conta').textContent()) === '3 de 43 itens', 'sem storage: marca normalmente');
  ok(erros.length === 0, `sem storage: sem erros ${erros.join(' | ')}`);
  await ctx.close();
}

// 13. Abertura com a logo: aparece, sai sozinha e não repete na mesma sessão
{
  const { ctx, page, erros } = await nova();
  await page.goto(url + '#meninos');
  ok(await page.locator('.abertura').isVisible(), 'abertura aparece na primeira visita');
  ok(await page.locator('.abertura__logo').evaluate((img) => img.complete && img.naturalWidth > 0), 'logo do clube carregada');
  const t0 = Date.now();
  await page.locator('.abertura').waitFor({ state: 'detached', timeout: 4000 }).catch(() => {});
  const ms = Date.now() - t0;
  ok((await page.locator('.abertura').count()) === 0, `abertura sai sozinha (${ms} ms depois do carregamento)`);
  // a entrada da etiqueta começa junto com a saída da cortina: espera ela assentar
  const topoOk = await page.waitForFunction(() => getComputedStyle(document.querySelector('.etiqueta')).opacity === '1', null, { timeout: 2000 }).then(() => true, () => false);
  ok(topoOk, 'topo visível depois da abertura');
  await page.reload();
  ok(!(await page.locator('.abertura').isVisible()), 'abertura não repete na mesma sessão');
  ok(erros.length === 0, `abertura sem erros ${erros.join(' | ')}`);
  await ctx.close();
}

// 14. Script bloqueado: a abertura some sozinha pelo CSS de reserva
{
  const { ctx, page } = await nova();
  await page.route(/assets\/index-.*\.js/, (r) => r.abort());
  await page.goto(url + '#meninos');
  await page.waitForTimeout(4200);
  const tapando = await page.evaluate(() => !!document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('.abertura'));
  ok(!tapando, 'sem script, a abertura sai da frente em ~3,5 s');
  await ctx.close();
}

await browser.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
process.exit(falhas ? 1 : 0);

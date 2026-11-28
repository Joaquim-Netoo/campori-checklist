# PROMPT: CHECKLIST DE VIAGEM "CAMPORI · ESCUDEIROS DE CRISTO"

## PAPEL E OBJETIVO

Você é um designer de produto e engenheiro de front-end sênior. Crie um **checklist web de bagagem** para o clube de Desbravadores **Escudeiros de Cristo**, que vai ao **Campori em Barretos (SP)**.

**Quem usa:** cerca de 60 pessoas (diretoria e crianças), além dos pais que ajudam a arrumar a bagagem. Todo mundo recebe o link pelo WhatsApp e abre no celular. **Sem login, sem cadastro.** A pessoa abre o link, escolhe Meninos ou Meninas, marca o que já guardou e vê a barra de progresso subir.

**A viagem (o motivo de existirem duas listas):**
- Saída de **Porto Velho (RO) no dia 2**, de ônibus, até Barretos (SP). São **12 dias fora**:
  - **3 dias de ônibus na ida**: só a **mochila**.
  - **6 dias de acampamento no Campori**: a **mala**.
  - **3 dias de ônibus na volta**: só a **mochila** (é a mesma mochila da ida).
- A mala vai no bagageiro e **não pode ser aberta durante a viagem**. Tudo o que for usado no ônibus precisa estar na mochila.

O resultado tem que ser bonito, claro e muito rápido no celular. Na dúvida entre mais efeito e mais clareza, escolha clareza.

---

## REGRA DE CUSTO

Use **apenas ferramentas, bibliotecas, fontes e hospedagem gratuitas**. Nada pago, nada de trial, nada de API paga, nenhuma skill de geração de imagem. GSAP é 100% gratuito no pacote público `gsap` do npm. Three.js é gratuito. Hospedagem: GitHub Pages, Vercel ou Netlify no plano free.

---

## SKILLS (INSTALE E USE NESTA ORDEM, COM PAPÉIS DEFINIDOS)

### Instalação (antes de qualquer código)
```bash
npx -y skills add Leonxlnx/taste-skill --skill "design-taste-frontend" --agent claude-code
npx -y skills add pbakaus/impeccable --agent claude-code
npx -y skills add greensock/gsap-skills --agent claude-code
npx -y skills add emilkowalski/skill --agent claude-code
#   se não encontrar: npx -y skills add emilkowalski/skills --agent claude-code
```
Para Three.js, use a skill de threejs que estiver instalada. Se não houver nenhuma, siga a documentação oficial do Three.js. Confira com `ls .claude/skills` e me avise se alguma instalação falhar.

### Processo
1. `superpowers:brainstorming` → confirme as "DECISÕES PARA CONFIRMAR" (abaixo) numa mensagem só.
2. `frontend-design` → plano de design (tokens de cor, tipo, layout e princípios) e revisão do plano contra o briefing antes de codar.
3. `superpowers:writing-plans` → `PLANO.md` com tarefas pequenas e verificáveis.

### Regras de uso das skills de design
Use as skills como uma equipe com papéis definidos, não todas ao mesmo tempo. Menos é mais: cada escolha visual precisa ter um motivo.

**Papéis (nesta ordem):**
1. **design-taste-frontend**: direção estética, layout e tipografia. Sempre primeiro.
2. **impeccable**: revisar coerência, identidade e qualidade antes de finalizar.
3. **gsap-*** (timeline e, se fizer sentido, scrolltrigger): animações de entrada e de retorno de ações, só onde guiam a leitura.
4. **threejs-***: no máximo **um** elemento 3D na página, que é a mala da tela de conclusão.
5. **emil-design-eng**: polimento final das microinterações (marcar item, trocar aba, barra de progresso, botões).

**Regras de contenção:**
- Escolha **uma** direção estética e mantenha. Não misture minimalist-ui, industrial-brutalist-ui e high-end-visual-design.
- Animação precisa ter função: orientar, dar retorno ou mostrar hierarquia. Se for só decoração, não faça.
- Nada de animar tudo no scroll. No máximo uma animação de entrada por seção.
- Durações curtas (150 a 400 ms em interações), sem ease-in em elementos que aparecem.
- Respeite `prefers-reduced-motion`: desligue ou reduza as animações e o 3D.
- 3D carregado tarde (lazy), com qualidade menor no celular e fallback estático.
- Performance é requisito: **Lighthouse ≥ 90 no celular**.

**Proibido:**
- Gradiente roxo ou azul genérico, Inter ou Roboto como fonte padrão, hero centralizado com dois botões, grade de 3 cards iguais, emojis como ícones, textos genéricos.
- Partículas, cursor customizado, parallax e efeitos empilhados só porque dá.

**Forma de trabalhar:**
- Antes de implementar algo grande, diga em 3 a 5 linhas quais skills vai usar e por quê.
- Faça **uma seção por vez**. Depois de cada uma, tire um screenshot com o chrome-devtools MCP (390 px e 1440 px), critique o resultado e só então me mostre.
- Se uma skill não acrescentar nada numa tarefa, não use, e me diga que decidiu não usar.

---

## DECISÕES PARA CONFIRMAR (PERGUNTE ANTES DE CODAR, NUMA MENSAGEM SÓ)

Pergunte com múltipla escolha e marque a sua recomendação:
1. **Cuecas na mochila (meninos):** a lista oficial do clube diz **4 peças íntimas**; eu tinha pedido **5 cuecas**. Qual vale? (Recomendado: seguir a lista oficial, 4, para não confundir os pais.)
2. **Itens da unidade** (balde retrátil, varal, amaciante, pomada, pasta d'água) são de uso coletivo. Entram na barra de progresso de cada pessoa? (Recomendado: sim, como "Combinado com a unidade", para ninguém esquecer de conferir.)
3. **Mês da saída:** é **2 de dezembro**? (Usado só no texto do topo.)
4. **Onde hospedar:** GitHub Pages (recomendado), Vercel ou Netlify.

Se eu não responder, siga as recomendações e registre no `DECISOES.md`.

---

## STACK (SIMPLES DE PROPÓSITO)

É uma página única. Não use React nem framework pesado: isso deixa o site mais leve e ajuda a bater Lighthouse ≥ 90.
- **Vite + TypeScript** (vanilla) + CSS próprio com variáveis.
- **GSAP** (`gsap`) e **Three.js** (`three`) carregados com `import()` dinâmico **só quando o checklist chegar a 100%**. Nada de 3D no carregamento inicial.
- Fontes do Google Fonts, hospedadas localmente em `public/fonts` (woff2), com `font-display: swap`.
- Estrutura:
  ```
  src/data/checklist.ts      (todas as listas: fácil para a diretoria editar)
  src/data/camisetas.ts      (plano de camisetas do ônibus)
  src/ui/                    (render das seções, barra, abas)
  src/celebration/mala3d.ts  (cena 3D + timeline GSAP, carregada sob demanda)
  src/styles/tokens.css
  ```
- Funciona como site estático e é publicado de graça.

---

## IDENTIDADE VISUAL

**Cores principais (obrigatórias):**
| Token | Hex | Uso |
|---|---|---|
| `--amarelo` | `#F2B33D` | cor de destaque: mochila, botões, item marcado |
| `--azul` | `#3B5B8A` | cor dominante: topo, títulos, mala |
| `--fundo` | branco ou quase branco (defina) | fundo de leitura |
| `--tinta` | escuro e legível (defina) | texto principal |

**Cores da barra de progresso (obrigatórias):**
| Faixa | Cor |
|---|---|
| 0 a 25% | vermelho (defina um vermelho que combine com a paleta, ex.: `#D6453D`) |
| 26 a 75% | amarelo `#F2B33D` |
| 76 a 99% | azul `#3B5B8A` |
| 100% | estado **"Completo"**: barra cheia em azul, com um selo de check amarelo e o texto `Completo` |

- **Meninos e meninas usam as mesmas cores.** Não troque a paleta por aba.
- O amarelo nunca carrega texto pequeno em branco (contraste). Confira tudo em WCAG AA.
- Modo escuro automático (`prefers-color-scheme`) com a mesma ideia: azul e amarelo continuam mandando.
- Tipografia: uma família de títulos com personalidade, que lembre letreiro de ônibus ou etiqueta de bagagem (ex.: Archivo em largura expandida, ou outra escolhida pela Taste Skill), e uma de leitura muito legível para criança e para pais no celular (ex.: Atkinson Hyperlegible). Nada de Inter, Roboto, Poppins ou Montserrat.
- Ícones de traço fino em SVG próprio (mochila, mala, ônibus, barraca). Nada de emoji como ícone.

---

## ESTRUTURA DA PÁGINA

### 1. Topo
- Nome: **Escudeiros de Cristo · Campori Barretos**
- Título: **Checklist da viagem**
- Texto curto: `Marque o que já está guardado. O progresso fica salvo neste celular.`
- **Faixa dos 12 dias** (a imagem principal da página): 12 quadradinhos em linha.
  - Dias 1 a 3: **Ônibus · mochila** (amarelo)
  - Dias 4 a 9: **Campori · mala** (azul)
  - Dias 10 a 12: **Ônibus · mochila** (amarelo)
  - Abaixo: `Saída de Porto Velho no dia 2. A mala vai no bagageiro e não abre na estrada.`
- Abas **Meninos | Meninas** (botões grandes, 44 px de altura mínima). A aba escolhida fica salva e também vai na URL (`#meninos`, `#meninas`), para a diretoria mandar o link certo para cada grupo.

### 2. Barra de progresso (fixa no topo ao rolar)
- Mostra `%` e `X de Y itens`, com as cores da tabela acima.
- Transição de largura e de cor de ~300 ms com ease-out.
- Acessível: `role="progressbar"` com `aria-valuenow`, `aria-valuemin`, `aria-valuemax`.
- Cada lista (Mochila e Mala) também mostra o seu próprio contador no título, ex.: `Mochila · 12 de 18`.

### 3. Lista da MOCHILA (ida e volta, vai no ônibus)
Título: **Mochila** · subtítulo: `Vai com você no ônibus, na ida e na volta.`

Cada item tem a **quantidade em destaque** à esquerda (número grande) e o texto à direita. Itens marcados ficam com o texto mais apagado e o check amarelo.

**Meninos:**
| Qtd | Item | Observação |
|---|---|---|
| 3 | Camisetas | `Definir quais na reunião de sábado` (ver plano de camisetas abaixo) |
| 2 | Calças | |
| 1 | Lenço do clube | |
| 4 | Cuecas | quantidade sujeita à decisão 1 |
| 1 | Kit de higiene em frascos pequenos para 2 banhos | `Shampoo, condicionador e sabonete líquido` |
| 1 | Creme dental | |
| 1 | Escova de dente | |
| 1 | Papel higiênico | |
| 1 | Lenço umedecido | |
| 1 | Álcool 70 | |
| 1 | Toalha | |
| 1 | Chinelo | |
| 1 | Garrafa de água | `Não pode ser de ferro` |
| — | Remédios de uso contínuo | **opcional**: `Se usar, leve com a receita e avise a diretoria` |

**Meninas:** os mesmos itens, com estas diferenças:
| Qtd | Item | Observação |
|---|---|---|
| 4 | Calcinhas | no lugar de "Cuecas" |
| 2 | Tops | só meninas |
| 1 | Absorventes | só meninas |
| 1 | Protetor diário | só meninas |

**Grupo "Para a volta (passeio)"**, dentro da Mochila. Esses itens vão na mala na ida e passam para a mochila antes de sair de Barretos. Mostre um aviso curto no grupo: `Vai na mala na ida. Passe para a mochila antes da volta.`
| Qtd | Item | Meninos | Meninas |
|---|---|---|---|
| 1 | Peça de banho | `Calção de banho` | `Maiô` |
| 1 | Camiseta com proteção UV | ✓ | ✓ |
| 1 | Protetor solar | ✓ | ✓ |

### 4. Plano de camisetas do ônibus (cartão informativo, sem checkbox)
Título: **Qual camiseta usar no ônibus** · selo: `Sugestão da diretoria`

Mostre como duas linhas do tempo curtas, lado a lado no desktop e empilhadas no celular:

**Ida**
1. Sair com a camiseta dos **Escudeiros**
2. 1ª troca: camiseta **especial**
3. 2ª troca: camiseta dos **Escudeiros** (é com ela que vamos chegar no Campori)

**Volta**
1. Sair com a camiseta dos **Escudeiros**
2. **Passeio**
3. Sair do passeio com a camiseta dos **Escudeiros**
4. 1ª troca: camiseta **especial**
5. 2ª troca: camiseta de **campo**

Aqui a numeração faz sentido, porque é uma sequência. Use as cores: Escudeiros = azul, especial = amarelo, campo = um tom neutro.

### 5. Lista da MALA (até 10 kg, vai no bagageiro)
Título: **Mala** · selo em destaque: `Até 10 kg` · subtítulo: `Fica no bagageiro e só abre no Campori.`

**Roupas (Meninos):**
| Qtd | Item | Observação |
|---|---|---|
| 5 | Camisetas dos Escudeiros de Cristo | `No mínimo` |
| 5 | Calças ou shorts | `No mínimo` |
| 2 | Pijamas | |
| 1 | Uniforme de gala completo com lenço | |
| 20 | Cuecas | |
| 10 | Pares de meia | |
| 1 | Tênis extra | |
| 1 | Sapato | |
| 1 | Toalha | |

**Roupas (Meninas):** iguais, com estas diferenças:
- `20 Calcinhas` no lugar de "Cuecas".
- `1 Sapato ou sapatilha` com a observação `Não esquecer a meia branca`.

**Higiene (todos):**
| Qtd | Item | Observação |
|---|---|---|
| 1 | Shampoo | `Embalado` |
| 1 | Condicionador | `Embalado` |
| 1 | Sabonete líquido | `Embalado` |
| 1 | Sabonete em saboneteira | `Para lavar roupa, se precisar` |
| 1 | Creme dental | |
| 1 | Escova de dente | |

**Área de acampamento (todos):**
| Qtd | Item | Observação |
|---|---|---|
| 1 | Colchonete | `No máximo 70 cm de largura` |
| 1 | Lençol | |
| 1 | Cadeira ou banquinho | |

**Itens da unidade (combinar com a sua unidade quem leva):** o checkbox aqui significa "combinado com a unidade". Mostre um aviso: `Não precisa cada um levar. Combine com a sua unidade.`
| Item |
|---|
| Balde retrátil |
| Varal para peças íntimas |
| Amaciante |
| Pomada |
| Pasta d'água |

### 6. Ações no fim da lista
- `Compartilhar no WhatsApp`: link `https://wa.me/?text=` com o texto `Checklist da viagem ao Campori: <link da aba atual>`.
- `Copiar link`, com retorno visual `Link copiado`.
- `Desmarcar tudo`, com confirmação **dentro da página** (sem `confirm()` do navegador): `Desmarcar todos os itens desta aba?` · `Desmarcar` · `Cancelar`.
- Estilo de impressão (`@media print`): lista limpa em preto e branco, com quadradinhos para marcar à caneta, sem a barra fixa e sem o 3D. Ajuda os pais que preferem papel.

### 7. Rodapé
- `Escudeiros de Cristo · Campori Barretos` e `Dúvidas? Fale com a diretoria do clube.`

---

## COMPORTAMENTO DO CHECKLIST

- **Dados num só lugar:** `src/data/checklist.ts` guarda as listas com `id` estável, `qtd`, `texto`, `obs`, `genero` (`todos`, `meninos`, `meninas`), `secao` e `opcional`. A diretoria precisa conseguir trocar um item editando só esse arquivo.
- **Salvo no aparelho:** `localStorage`, uma chave por aba (`checklist-campori-v1-meninos`, `checklist-campori-v1-meninas`), sempre dentro de `try/catch`. Se o storage não existir, a página funciona normalmente, só não lembra. Se um item for removido da lista, ignore o `id` salvo dele; se for adicionado, ele começa desmarcado.
- **Itens opcionais** (remédios): além de marcar, têm um botão pequeno `Não preciso`, que conta como resolvido na barra.
- **Cálculo da barra:** itens resolvidos ÷ itens da aba atual (mochila + grupo da volta + mala + acampamento + unidade, conforme a decisão 2). O cartão de camisetas não conta.
- **Checkbox de verdade:** `<input type="checkbox">` com `<label>` (área de toque inteira do item, mínimo 44 px), foco visível, navegação por teclado.

### Microinterações (seguindo a skill do Emil)
- Marcar item: o check se desenha (traço SVG, ~200 ms, ease-out) e a caixa dá um `scale(0.96)` no toque. Desmarcar é instantâneo.
- Trocar de aba: transição curta (150 a 200 ms) só de opacidade. Nada de deslizar a página.
- Barra: largura e cor mudam juntas em ~300 ms.
- Quando uma lista inteira (Mochila ou Mala) fica completa, o título dela ganha um selo `Pronta` com um pequeno pulso único. É o único retorno extra antes dos 100%.

---

## CONCLUSÃO EM 100%: A MALA 3D FECHANDO (GSAP + THREE.JS)

Quando o último item da aba for marcado (passando de menos de 100% para 100%), abra uma tela de conclusão:

**Cena (Three.js, modelada em código, sem baixar modelo):**
- Uma mala aberta, em azul `#3B5B8A`, com duas alças/cintas amarelas `#F2B33D`, cantoneiras e uma alça de mão.
- Dentro dela, algumas roupas dobradas (blocos com cantos arredondados) em azul claro, amarelo e branco.
- Luz suave (hemisférica + uma direcional), sombra simples de contato no chão, fundo transparente sobre a cor da página.

**Timeline (GSAP, ~1,6 s no total):**
1. A mala aparece aberta, subindo levemente (ease-out, ~350 ms).
2. A tampa **fecha** girando na dobradiça de trás (~500 ms).
3. Ao bater, a mala dá um pequeno "assentamento" (achata 4% e volta, ~250 ms).
4. As cintas amarelas "travam" (deslizam um pouco, ~200 ms).
5. A mala gira devagar uns 25°, e aparece o texto **Checklist completo** com o check amarelo, seguido de `Mochila e mala prontas para o Campori.`
6. Botão `Voltar para a lista`. `Esc` também fecha.

**Regras do 3D:**
- `gsap` e `three` só são baixados nesse momento (`import()` dinâmico). Durante o carregamento, mostre o texto de conclusão já, para ninguém esperar.
- Celular: `devicePixelRatio` limitado a 1,5 e geometria simples. Desktop: até 2.
- `prefers-reduced-motion` ou WebGL indisponível ou falha ao carregar: mostre uma **ilustração SVG estática** da mala fechada com as cintas amarelas e o mesmo texto. Nada quebra.
- Ao fechar a tela, pare o loop de render e libere geometrias, materiais e o renderer.
- Se a pessoa já abrir a página com 100%, **não** dispare a animação sozinha: mostre a barra em `Completo` e um botão `Ver a mala fechando`.
- A tela de conclusão é um diálogo acessível (`role="dialog"`, `aria-modal`, foco vai para o botão e volta para a lista ao fechar).

---

## RESPONSIVO E ACESSIBILIDADE

- Pensado primeiro para celular (390 px). Teste também em 360, 768 e 1440 px. Sem scroll horizontal, gutter de 16 px.
- No desktop, as listas podem ficar em duas colunas (Mochila | Mala), com a barra e as abas fixas em cima.
- Texto do corpo com no mínimo 16 px, contraste AA, `lang="pt-BR"`, um único `h1`, `title` e `meta description`, favicon de mala.
- Open Graph com título e imagem simples, para o link ficar bonito quando for compartilhado no WhatsApp.

---

## PERFORMANCE

- Lighthouse no celular: **≥ 90** em Performance, Acessibilidade e Boas práticas.
- Carregamento inicial sem GSAP e sem Three.js. JS inicial pequeno.
- Fontes com preload só das duas principais.
- Nenhuma dependência externa em tempo de execução (sem CDN).

---

## VALIDAÇÃO COM CHROME-DEVTOOLS (OBRIGATÓRIA)

1. Rode `npm run dev` e abra a página.
2. Screenshots de cada seção em 390 px e 1440 px, nas abas Meninos e Meninas, no tema claro e no escuro.
3. Confira, item por item, que **as duas abas batem com a lista oficial** deste prompt (quantidades, textos e diferenças de meninos e meninas).
4. Marque itens e confirme as cores da barra: 25% vermelho, 26% amarelo, 75% amarelo, 76% azul, 99% azul, 100% Completo.
5. Recarregue a página: os itens marcados continuam. Troque de aba: cada aba tem o seu progresso. Abra `#meninas` direto: abre na aba certa.
6. Teste `Não preciso` nos remédios, `Desmarcar tudo` (com a confirmação na página), `Copiar link` e o link do WhatsApp.
7. Chegue a 100%: a mala 3D fecha e aparece "Checklist completo". Grave a sequência em screenshots. Recarregue: a animação não dispara sozinha.
8. Emule `prefers-reduced-motion` e confirme a versão estática. Bloqueie o carregamento do chunk 3D e confirme o fallback em SVG.
9. Veja a prévia de impressão.
10. Console sem erros. Network sem 404.
11. Navegação completa só com teclado.
12. Rode o Lighthouse no modo celular e reporte as notas; corrija se algo ficar abaixo de 90.

---

## ENTREGA

- Projeto rodando com `npm run dev` e build com `npm run build`.
- Publicado de graça (GitHub Pages por padrão) com um link fácil de mandar no WhatsApp.
- `README.md` curto explicando **como a diretoria edita os itens** em `src/data/checklist.ts` e como publicar de novo.
- `DECISOES.md` com as decisões confirmadas, as fontes escolhidas e as skills que você decidiu não usar (e por quê).
- Ao final, me envie: o link publicado, os screenshots das duas abas, a sequência da mala fechando e as notas do Lighthouse.

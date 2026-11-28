# Decisões do projeto

Checklist de viagem · Escudeiros de Cristo · Campori Barretos

## Decisões confirmadas (28/11/2026)

| # | Tema | Decisão | Observação |
|---|---|---|---|
| 1 | Peças íntimas na mochila | **5 cuecas** (meninos) e **5 calcinhas** (meninas) | Diverge da lista oficial (4). Escolha do responsável. Na mala continuam 20. |
| 2 | Itens da unidade | **Cartão informativo, sem checkbox, fora da barra** | "Essa parte é do conselheiro." Selo `Responsabilidade do conselheiro`. Aparece também na impressão. |
| 3 | Data da saída | **2 de janeiro de 2027**, citada **uma única vez** (texto abaixo da faixa dos 12 dias) | Os quadradinhos da faixa não levam data. |
| 4 | Hospedagem | **GitHub Pages**, deploy por GitHub Actions | |

## Mudanças pedidas depois da publicação (28/11/2026)

| # | Pedido | O que foi feito |
|---|---|---|
| 5 | Juntar álcool 70 e lenço umedecido, com ênfase em pacote | Um item só: **"1 Pacote de lenço umedecido com álcool 70"** (palavra *Pacote* em negrito) e a observação "Um pacote só: não precisa levar álcool à parte". Mantém o `id` do lenço (quem marcou o lenço continua marcado). Totais: 34 itens (meninos) e 37 (meninas). |
| 6 | Melhorar a fonte dos números e centralizar | O zero da Atkinson é cortado ("7Ø"); os algarismos do texto agora vêm da Archivo (subset só com 0–9 e %, ~3 KB por peso, via `unicode-range`). A quantidade de cada item fica centralizada numa plaquinha de largura fixa com algarismos tabulares. |
| 7 | Animações com GSAP | GSAP + ScrollTrigger agora fazem parte do carregamento inicial (pedido explícito; o briefing original deixava o GSAP só para os 100%). Uma entrada por seção, disparada uma vez; contagem do % da barra; tudo desligado com "reduzir movimento". |
| 8 | Tela de carregamento com a logo do clube | Logo extraída do PDF enviado (JPEG 1343×1600), fundo preto trocado por transparência só a partir das bordas, salva em WebP (26 KB / 12 KB). Aparece **uma vez por sessão** (recarregar não mostra de novo), fica no mínimo 0,9 s e no máximo 2,5 s, e sobe como cortina. Se o script falhar, um CSS de reserva a tira da frente em 3,5 s. |

| 9 | Folhas com textura de papel amassado | Dois ladrilhos de 600 px gerados com filtros SVG (vincos com `feTurbulence` + luz rasante), sem imagem paga: `papel-claro.webp` (20 KB, `multiply` no tema claro) e `papel.webp` (42 KB, `soft-light` no escuro). Aplicados na etiqueta, nas folhas, nos cabeçalhos coloridos, nos tíquetes e nas faixas de grupo. Saem na impressão. Gerador: `scripts/papel.mjs`. |
| 10 | Ao marcar, riscar como caneta | Traço azul de esferográfica, levemente torto, sobre o nome do item: um por linha quando o nome quebra, desenhado com GSAP (stroke-dashoffset, ~0,2–0,3 s por linha). O traço de cada item é sempre o mesmo (semente no `id`). Desmarcar apaga na hora; "Não preciso" também risca. Itens já marcados aparecem riscados ao abrir a página; os riscos se refazem quando a largura muda. |
| 11 | Itens novos (lista da diretoria) | **Mala:** 5 calças e 5 shorts separados (shorts com "Use a modéstia cristã na escolha"; o `id` antigo de "Calças ou shorts" ficou com as calças), capa de chuva, e grupo novo **Itens pessoais** (Bíblia, Lição da Escola Sabatina, garrafa de ferro). **Mochila:** grupo novo **Para o ônibus** (coberta e travesseiro, fora da mochila). **Meninas:** bermuda para usar com o maiô na piscina, no grupo da volta. Desodorante e perfume viraram dois itens, em **Higiene** (pedido seguinte; o desodorante mantém o `id` do item antigo). Totais: 43 itens (meninos) e 47 (meninas). |

Custo medido: JS inicial foi de 5,7 KB para 51 KB gzip (GSAP + ScrollTrigger). Lighthouse celular (com papel e caneta): Performance 98, Acessibilidade 100, Boas práticas 100, SEO 100; LCP 2,0 s (antes 1,0 s, porque a página fica atrás da abertura).

## Consequências no cálculo da barra

Conta: Mochila + grupo "Para a volta (passeio)" + Mala (roupas e higiene) + Área de acampamento.
Remédios (opcional): `Não preciso` conta como resolvido.
Não conta: plano de camisetas e itens da unidade.

## Fontes

- **Títulos:** Archivo (variável, largura 125, peso 800): letreiro de ônibus / etiqueta impressa.
- **Leitura:** Atkinson Hyperlegible Next (400/700). A reserva (Atkinson Hyperlegible) não foi necessária: a Next baixou normalmente.
- Arquivos woff2 só com o subset latin (acentos do português), hospedados em `public/fonts`: 14 + 12 + 12 KB. Preload só de Archivo 800 e Atkinson 400.
- Fontes sorteadas pela design-taste-frontend (Bodoni Moda/Jost; Libre Franklin/Source Serif 4) foram recusadas: não lembram ônibus e serifa/didone prejudica leitura no celular.

Plano visual completo: `.decibel/specs/2026-11-28-plano-visual.md`.

## Decisões visuais tomadas durante a construção

- **Letreiro "Porto Velho → Barretos"** ao lado da etiqueta, em amarelo sobre o azul: preenche a metade vazia do topo no desktop com algo da própria viagem (letreiro de destino do ônibus).
- **Cabeçalho das folhas em campo de cor cheio** (MOCHILA em tinta sobre amarelo, MALA em branco sobre azul), no lugar de uma faixa grossa no topo do cartão, que o audit do impeccable apontou como padrão genérico. Repete o código de cores da faixa dos 12 dias.
- **Desktop:** Mochila e camisetas na coluna da esquerda, Mala na da direita, para as colunas terminarem juntas.
- **Faixa dos dias no celular:** rótulos em duas linhas ("Ônibus" / "mochila") e sem ícone abaixo de 480 px, para caber em 3 de 12 colunas.

## Skills

| Skill | Uso |
|---|---|
| superpowers:brainstorming | Confirmação das 4 decisões numa mensagem só. |
| design-taste-frontend | Direção `page-is-the-object` (seed 714331121): a página é a etiqueta de bagagem. Lint de padrões banidos: 0 FAIL (padrões justificados anotados com `taste-skill-ignore`). |
| frontend-design | Plano de tokens, tipo e layout e revisão contra o briefing. |
| superpowers:writing-plans / executing-plans | `PLANO.md` e execução com testes primeiro. |
| emil-design-eng | Revisão das microinterações: entrada dos modais com `@starting-style` (0.96 → 1, 200 ms), desmarcar instantâneo de verdade, hover só com ponteiro fino. |
| impeccable (audit) | Detector: 3 achados corrigidos (faixa grossa em cartão arredondado, padding apertado nos selos, palavra sozinha na última linha). Depois: 0 achados. |

Usadas com ressalvas:
- **design-taste-frontend:** não segui o piso de 4 fotos reais nem o piso de 8 elementos animados / cortina no rodapé: o briefing pede clareza, uma animação por seção no máximo e Lighthouse ≥ 90.

Decidi não usar:
- **gsap-\* e threejs-\***: a timeline tem 7 tweens com a API central do GSAP e a cena usa só primitivas do Three.js (RoundedBoxGeometry, luz hemisférica + direcional). As skills não acrescentariam nada a isso; o resultado foi conferido por screenshots quadro a quadro.
- **gsap ScrollTrigger:** nenhuma animação de rolagem (o briefing proíbe animar tudo no scroll).
- **Decibel Designer** (pensamento lateral do brainstorming): ferramenta não disponível neste ambiente.
- **chrome-devtools MCP:** não disponível. No lugar: `playwright-core` dirigindo o Chrome instalado (`scripts/shots.mjs`, `scripts/validar.mjs`) e Lighthouse via `npx`.

## Verificação (28/11/2026)

- Testes da lógica (Vitest): 36 passando.
- Validação ponta a ponta (`scripts/validar.mjs`, build de produção): tudo certo — conteúdo das duas abas, faixas de cor 25/28/74/77/97/100%, persistência, abas independentes, `#meninas` direto, "Não preciso", 100% abre a mala 3D, Esc fecha e libera o canvas, recarregar em 100% não dispara, "Ver a mala fechando", desmarcar com confirmação, WhatsApp, copiar link, reduced motion e chunk 3D bloqueado mostram o SVG, three/gsap fora do carregamento inicial, sem CDN, teclado, página sem localStorage.
- Lighthouse celular: Performance 100, Acessibilidade 100, Boas práticas 100, SEO 100 (LCP 1,0 s, CLS 0, TBT 0 ms).
- JS inicial: 5,7 KB gzip. Chunk 3D (sob demanda): 160 KB gzip.

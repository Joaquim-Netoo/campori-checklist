# Plano visual · Checklist da viagem

Skills: design-taste-frontend (direção sorteada `page-is-the-object`, seed 714331121) + frontend-design (tokens e revisão).
Onde a skill e o `PROMPT.md` discordam, vale o prompt.

## A ideia

> Nesta página, **a etiqueta de bagagem da viagem Porto Velho → Barretos** vira **o objeto de papel que carrega o topo e dá forma às listas**.

Teste do concorrente: outro clube indo ao mesmo Campori não tem a rota, os 12 dias divididos em 3 + 6 + 3 nem a regra de "mala no bagageiro, não abre na estrada". A etiqueta é desta viagem.

A parte viva é o próprio checklist: marcar, ver a barra mudar de cor e fechar a mala em 100%.

## Cor

| Token | Claro | Escuro | Papel |
|---|---|---|---|
| `--azul` | `#3B5B8A` | campo `#2E4A73`, texto `#9DB8E3` | dominante: campo do topo, títulos, Mala |
| `--amarelo` | `#F2B33D` | `#F2B33D` | destaque: Mochila, check, botão principal |
| `--vermelho` | `#D6453D` | `#E2605A` | só a barra de 0 a 25% |
| `--fundo` | `#EEF2F7` (cinza-azulado frio) | `#111A27` | chão da página |
| `--papel` | `#FFFFFF` | `#1B2638` | etiqueta e folhas das listas |
| `--tinta` | `#17233A` (marinho, puxado do azul) | `#E9EEF6` | texto |
| `--tinta-2` | `#4A5872` | `#AEB9CB` | observações (contraste AA em papel) |
| `--campo` | `#A39578` (cáqui de uniforme) | `#A39578` | camiseta de campo, sempre com texto em tinta |

Regras:
- Texto sobre amarelo sempre em `--tinta`, nunca em branco.
- Separação por degrau de tom (fundo e papel), sem linha e sem sombra em repouso. Sombra só no diálogo.
- Sem gradiente.

## Tipo

- **Títulos:** Archivo variável, largura 125 e peso 800, que lembra letreiro de ônibus e etiqueta impressa. Entrelinha 0,92 e tracking -0,02em. Caixa alta só na palavra-título "MALA" e "MOCHILA", porque etiqueta é impressa assim.
- **Leitura:** Atkinson Hyperlegible Next nos pesos 400 e 700; se o download falhar, uso Atkinson Hyperlegible. Texto a 17px no celular e 18px no desktop, com entrelinha 1,5.
- **Números de quantidade:** Archivo 800 com algarismos tabulares, a 28px no celular. É o maior elemento de cada linha.
- **Cinco tamanhos no máximo:** pequeno 14px, corpo 17 a 18px, quantidade 28px, título de seção `clamp(2.5rem, 10cqw, 5rem)` e h1 `clamp(2.75rem, 9vw, 4.5rem)`.
- **Fontes:** woff2 locais em `public/fonts`, subset latin, com preload só das duas principais.

## Layout

Gutter de 16px no celular e 32px no desktop, tudo alinhado à esquerda. Um único raio, de 6px. Os botões são retangulares com esse raio, e a altura mínima é 44px (56px nas abas).

```
CELULAR 390                          DESKTOP 1440
┌──────────────────────────┐         ┌──────────────────────────────────────────┐
│ campo azul               │         │ campo azul                               │
│ ┌──────────────────────┐ │         │  ┌───────────────────────────┐           │
│ │ o  Escudeiros · Camp.│ │ ← furo  │  │ o etiqueta (offset à esq.) │  abas     │
│ │ Checklist            │ │  da     │  │ h1 · texto · faixa 12 dias │  [Men|Mna]│
│ │ da viagem            │ │  etiq.  │  └───────────────────────────┘           │
│ │ texto curto          │ │         ├──────────────────────────────────────────┤
│ │· · · · · · · · · · · │ │ ← picote│ barra fixa: 42% ▓▓▓▓░░░░  18 de 43 itens │
│ │[][][][][][][][][][][]│ │ 12 dias ├────────────────────┬─────────────────────┤
│ │ amar.  azul   amar.  │ │         │ MOCHILA  12 de 18  │ MALA   Até 10 kg    │
│ └──────────────────────┘ │         │ folha amarela-borda│ folha azul-borda    │
│ Saída em 2/jan/2027 ...  │         │  3  Camisetas      │  5  Camisetas ...   │
│ [ Meninos ][ Meninas ]   │         │  2  Calças         │  Higiene            │
├──────────────────────────┤         │  Para a volta      │  Acampamento        │
│ barra fixa ▓▓▓░░ 42%     │         │                    │  Itens da unidade   │
├──────────────────────────┤         ├────────────────────┴─────────────────────┤
│ MOCHILA        12 de 18  │         │ Qual camiseta usar no ônibus             │
│  3  Camisetas            │         │ [ Ida: slip ]   [ Volta: slip ]          │
│  2  Calças …             │         ├──────────────────────────────────────────┤
│ ┄ Para a volta ┄         │         │ ações: WhatsApp · Copiar · Desmarcar     │
├──────────────────────────┤         │ rodapé = verso da etiqueta               │
│ Camisetas: Ida / Volta   │         └──────────────────────────────────────────┘
├──────────────────────────┤
│ MALA          Até 10 kg  │
│ Roupas / Higiene / Acamp.│
│ Itens da unidade (info)  │
├──────────────────────────┤
│ ações · rodapé           │
└──────────────────────────┘
```

Peça por peça:
1. **Topo:** campo azul de ponta a ponta com uma etiqueta de bagagem em papel por cima. A etiqueta tem os dois cantos de cima cortados com `clip-path` e um furo redondo à esquerda com um cordão amarelo em SVG. Embaixo há um canhoto separado por um picote de pontos redondos de 4px; nele fica a faixa dos 12 dias (3 amarelos, 6 azuis e 3 amarelos), com os rótulos de fase embaixo de cada bloco e sem datas. O texto da data fica fora da etiqueta, no campo azul, e aparece uma vez só. As abas vêm logo abaixo.
2. **Barra fixa:** fica em `--papel`, com a trilha em `--fundo`, o preenchimento na cor da faixa, o `%` em Archivo e "X de Y itens" no texto de leitura.
3. **Mochila:** é uma folha de papel com uma faixa amarela de 8px no topo, a cor da mochila. O título "MOCHILA" em Archivo expandido ocupa a largura toda, e o contador fica ao lado. Cada linha tem a quantidade grande à esquerda e o texto e a observação à direita, com o check no fim. O grupo "Para a volta" abre com um picote e o aviso.
4. **Camisetas:** são dois tíquetes de itinerário com a borda de baixo em zigue-zague e listas `<ol>` de verdade, porque ali é uma sequência. Cada passo leva uma pastilha da cor da camiseta (Escudeiros em azul, especial em amarelo e campo em cáqui).
5. **Mala:** é uma folha com uma faixa azul no topo. A palavra "MALA" é gigante e ocupa a coluna, com o selo "Até 10 kg" em amarelo e texto em tinta. Os grupos Roupas, Higiene e Acampamento abrem com uma barra cheia em `--fundo` que mostra o nome e o contador. Ficam sempre abertos, porque esconder itens atrapalharia a clareza.
6. **Itens da unidade:** é um cartão em `--fundo`, sem faixa de cor, com o selo "Responsabilidade do conselheiro" e a lista em texto simples.
7. **Ações:** ficam num bloco azul, com o botão principal amarelo (Compartilhar no WhatsApp) e dois secundários em papel.
8. **Rodapé:** é o "verso da etiqueta", uma faixa de papel curta com o nome do clube e a frase de dúvidas.

## Princípios

1. **Só a etiqueta é ousada.** O resto é silencioso e disciplinado.
2. **Amarelo é mochila e azul é mala, sempre.** Vale na faixa dos dias, nas faixas das folhas, no 3D e na impressão (em tons de cinza ou contorno).
3. **A quantidade vem primeiro.** Os pais conferem número por número.
4. **Clareza antes de efeito.** Nenhuma animação sem função.

## Revisão contra o briefing (o que mudei e por quê)

- **Fontes sorteadas:** Bodoni Moda e Jost, depois Libre Franklin e Source Serif 4, foram trocadas por Archivo expandida e Atkinson Hyperlegible, que são as do briefing. Didone e serifa de jornal não lembram ônibus e prejudicam a leitura de criança no celular.
- **Fundo:** pensei primeiro em papel creme e troquei por cinza-azulado frio (`#EEF2F7`). Creme é um padrão manjado e brigaria com o azul.
- **Mala:** o modelo sorteado tinha grupos em `<details>` recolhidos. Os grupos ficam sempre abertos, porque o checklist precisa mostrar tudo.
- **Desktop:** o modelo sorteado empilha as seções, e o briefing permite Mochila e Mala em duas colunas. Usei as duas colunas, com as camisetas embaixo delas em largura total e Ida e Volta lado a lado.
- **Fotos:** a skill exige pelo menos 4 fotos reais. Não há fotos honestas desta viagem, e Lighthouse e clareza pedem leveza, então ficam só os ícones SVG próprios pedidos no briefing.
- **Movimento:** a skill pede pelo menos 8 elementos animados e cortina no rodapé. O briefing limita a uma entrada por seção, e só com função, então ficam só as microinterações do briefing e a mala 3D.
- **Teste do genérico:** o padrão seria cards brancos arredondados com sombra e um hero centralizado. Aqui o topo é um objeto (a etiqueta com picote), os títulos são palavras-etiqueta gigantes e não há card grid.

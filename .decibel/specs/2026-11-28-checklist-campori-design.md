# Spec: Checklist da viagem · Campori Barretos

Fonte principal: `PROMPT.md`. Este documento registra só o que o brainstorming decidiu ou ajustou. Onde não houver ajuste, vale o prompt.

## Ajustes ao prompt

1. **Mochila:** 5 cuecas (meninos), 5 calcinhas (meninas).
2. **Itens da unidade:** cartão informativo no fim da Mala.
   - Título `Itens da unidade`, selo `Responsabilidade do conselheiro`.
   - Texto: `O conselheiro da unidade organiza quem leva.`
   - Lista sem checkbox: Balde retrátil, Varal para peças íntimas, Amaciante, Pomada, Pasta d'água.
   - Não entra na barra nem no contador da Mala. Aparece na impressão.
3. **Data:** citada uma vez só, no texto abaixo da faixa dos 12 dias:
   `Saída de Porto Velho em 2 de janeiro de 2027. A mala vai no bagageiro e não abre na estrada.`
   Os quadradinhos mantêm apenas os rótulos de fase (Ônibus · mochila / Campori · mala).
4. **Hospedagem:** GitHub Pages via GitHub Actions (`base` do Vite ajustado ao nome do repositório).

## Arquitetura

- Vite + TypeScript vanilla, CSS próprio com variáveis (`src/styles/tokens.css`).
- `src/data/checklist.ts`: itens com `id`, `qtd`, `texto`, `obs`, `genero` (`todos|meninos|meninas`), `secao`, `opcional`. Itens da unidade ficam num array separado `itensUnidade` (só texto), para deixar claro que não contam.
- `src/data/camisetas.ts`: linhas do tempo Ida/Volta.
- `src/ui/`: topo, abas, barra, listas, cartões, ações, diálogo.
- `src/celebration/mala3d.ts`: carregado por `import()` só ao chegar a 100%; fallback SVG.
- Estado: `localStorage` por aba (`checklist-campori-v1-meninos|meninas`), em `try/catch`; ids desconhecidos ignorados.
- Valores salvos por item: `marcado` ou `nao-preciso` (só opcionais).

## Barra

`resolvidos ÷ total` dos itens com checkbox da aba. Faixas de cor: 0–25 vermelho, 26–75 amarelo, 76–99 azul, 100 Completo.

## Fora do escopo

Login, backend, sincronização entre aparelhos, edição de itens pela interface.

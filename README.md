# Checklist da viagem · Escudeiros de Cristo

Checklist de bagagem para o Campori em Barretos. Cada pessoa abre o link no celular, escolhe Meninos ou Meninas e marca o que já guardou. O progresso fica salvo no próprio celular.

- Link dos meninos: `https://joaquim-netoo.github.io/campori-checklist/#meninos`
- Link das meninas: `https://joaquim-netoo.github.io/campori-checklist/#meninas`

## Como trocar um item

Tudo fica em um arquivo só: **`src/data/checklist.ts`**.

1. No GitHub, abra `src/data/checklist.ts` e clique no lápis (Edit).
2. Cada linha é um item, assim:
   ```ts
   { id: 'mochila-calcas', qtd: 2, texto: 'Calças', genero: 'todos', secao: 'mochila' },
   ```
   - `qtd`: a quantidade (use `null` quando não houver número).
   - `texto`: o nome do item.
   - `obs`: observação em letra menor (opcional), ex.: `obs: 'No mínimo'`.
   - Para destacar uma palavra em negrito, escreva `**assim**` dentro do `texto` (ex.: `'**Pacote** de lenço umedecido com álcool 70'`).
   - `genero`: `'todos'`, `'meninos'` ou `'meninas'`.
   - `secao`: `'mochila'`, `'onibus'` (vai na mão, fora da mochila), `'volta'` (passeio), `'roupas'`, `'higiene'`, `'pessoais'` ou `'acampamento'`.
3. **Mudar** um item: altere `qtd`, `texto` ou `obs`. **Não mude o `id`**, porque é ele que guarda o que cada pessoa já marcou.
4. **Acrescentar**: copie uma linha e dê um `id` novo (ex.: `'mala-repelente'`). O item novo aparece desmarcado para todo mundo.
5. **Tirar**: apague a linha.
6. Os itens da unidade (responsabilidade do conselheiro) ficam em `itensUnidade`, no mesmo arquivo. O plano de camisetas do ônibus fica em `src/data/camisetas.ts`.
7. Clique em **Commit changes**. Em cerca de 2 minutos o site publica sozinho. A aba **Actions** do GitHub mostra o andamento. Se aparecer um X vermelho, abra e veja o erro: os testes conferem as listas antes de publicar.

> Se mudar quantidades de propósito, o teste `src/data/checklist.test.ts` vai reclamar (ele confere a lista oficial). Atualize o número no teste também.

## Rodar no computador

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm test         # confere as listas e a lógica
npm run build    # gera a pasta dist
npm run preview  # serve a pasta dist
```

Ferramentas de conferência (usam o Chrome instalado):

```bash
node scripts/validar.mjs http://localhost:4173/   # testa a página inteira (contra o preview)
node scripts/shots.mjs http://localhost:5173/     # screenshots em .shots/
node scripts/og.mjs                               # refaz a imagem de compartilhamento
```

## Publicar de novo

Qualquer commit na branch `main` publica automaticamente pelo GitHub Actions (`.github/workflows/pages.yml`). Para publicar manualmente, use **Actions → Publicar no GitHub Pages → Run workflow**.

Tudo é gratuito: Vite, Three.js, GSAP, fontes do Google Fonts (hospedadas no próprio site) e GitHub Pages.

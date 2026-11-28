# Checklist da viagem · Plano de implementação

> **Para agentes:** execute com `superpowers:executing-plans` (ou `superpowers:subagent-driven-development`), tarefa por tarefa, marcando os `- [ ]`.

**Objetivo:** página única, estática e gratuita, onde cada pessoa do clube marca a bagagem (Meninos/Meninas), vê a barra subir e, em 100%, vê a mala 3D fechar.

**Arquitetura:** Vite + TypeScript vanilla. Lógica pura e testada em `src/data` e `src/state`; renderização em `src/ui` por template string + delegação de eventos; a conclusão (`src/celebration`) carrega `three` e `gsap` por `import()` só em 100%, com fallback SVG. Publicação no GitHub Pages por Actions, `base: './'`.

**Stack:** Vite, TypeScript, Vitest (lógica), `three`, `gsap`, `playwright-core` com o Chrome instalado (screenshots e validação), Lighthouse via `npx`.

**Fontes de verdade:** `PROMPT.md` → `DECISOES.md` → `.decibel/specs/2026-11-28-checklist-campori-design.md` → `.decibel/specs/2026-11-28-plano-visual.md`.

**Nota sobre ferramentas:** o MCP `chrome-devtools` citado no prompt não está disponível neste ambiente. Screenshots e validação usam `playwright-core` dirigindo o Chrome instalado (gratuito, nada baixado além do pacote npm).

**Nota sobre o código visual:** lógica, dados, testes, config e 3D estão completos aqui. O CSS das seções traz os tokens e as regras estruturais; o acabamento é feito seção por seção, com screenshot 390/1440 e crítica, como o prompt exige.

---

## Mapa de arquivos

```
index.html                      marcação estática: topo, sprite SVG, barra, contêineres, diálogos
vite.config.ts · tsconfig.json · package.json
public/fonts/*.woff2            Archivo 125/800, Atkinson Hyperlegible Next 400/700
public/favicon.svg · public/og.png
scripts/baixar-fontes.mjs       baixa woff2 latin do Google Fonts
scripts/shots.mjs               screenshots 360/390/768/1440 × abas × temas
scripts/validar.mjs             validação ponta a ponta (Playwright)
scripts/og.mjs                  gera public/og.png
src/main.ts                     inicialização e ligação de tudo
src/data/checklist.ts           TODAS as listas (a diretoria edita só aqui)
src/data/camisetas.ts           plano de camisetas do ônibus
src/state/estado.ts             localStorage por aba, seguro
src/state/progresso.ts          cálculo da barra e faixas de cor
src/state/aba.ts                aba inicial (hash > salvo > meninos), links
src/ui/listas.ts                HTML das listas e contadores
src/ui/camisetas.ts             HTML das linhas do tempo
src/ui/barra.ts                 atualização da barra fixa
src/ui/acoes.ts                 WhatsApp, copiar link, desmarcar tudo
src/celebration/conclusao.ts    diálogo, foco, decisão 3D x fallback
src/celebration/mala3d.ts       cena Three.js + timeline GSAP (chunk sob demanda)
src/styles/tokens.css · base.css · componentes.css · print.css
src/**/*.test.ts                testes Vitest da lógica
```

---

### Tarefa 0: Esqueleto do projeto

**Arquivos:** criar `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html` (mínimo), `src/main.ts` (mínimo).

- [ ] **Passo 1: package.json**

```json
{
  "name": "checklist-campori",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "fontes": "node scripts/baixar-fontes.mjs",
    "shots": "node scripts/shots.mjs",
    "validar": "node scripts/validar.mjs"
  }
}
```

- [ ] **Passo 2: dependências**

Run: `npm i gsap three && npm i -D vite typescript vitest @types/three playwright-core`
Expected: instala sem erro; `package.json` ganha `dependencies` e `devDependencies`.

- [ ] **Passo 3: tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vite/client"],
    "strict": true,
    "noEmit": true,
    "isolatedModules": true,
    "noUnusedLocals": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

- [ ] **Passo 4: vite.config.ts**

```ts
import { defineConfig } from 'vite';

// base relativa: funciona no GitHub Pages com qualquer nome de repositório
export default defineConfig({
  base: './',
  build: { target: 'es2020' },
});
```

- [ ] **Passo 5: index.html e main.ts mínimos**

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Checklist da viagem · Escudeiros de Cristo</title>
  </head>
  <body>
    <h1>Checklist da viagem</h1>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

```ts
// src/main.ts
console.info('checklist ok');
```

- [ ] **Passo 6: verificar**

Run: `npm run build`
Expected: `dist/index.html` gerado, sem erros de TypeScript.

- [ ] **Passo 7: commit**

```bash
git add -A && git commit -m "chore: esqueleto Vite + TypeScript"
```

---

### Tarefa 1: Dados do checklist

**Arquivos:** criar `src/data/checklist.ts`, `src/data/checklist.test.ts`.

- [ ] **Passo 1: teste que falha**

```ts
// src/data/checklist.test.ts
import { describe, it, expect } from 'vitest';
import { itens, itensDaAba, itensDaLista, itensUnidade } from './checklist';

const textos = (aba: 'meninos' | 'meninas', secao: string) =>
  itensDaAba(aba).filter((i) => i.secao === secao).map((i) => `${i.qtd ?? '-'} ${i.texto}`);

describe('checklist', () => {
  it('ids são únicos', () => {
    const ids = itens.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('totais por aba (unidade não conta)', () => {
    expect(itensDaAba('meninos')).toHaveLength(35);
    expect(itensDaAba('meninas')).toHaveLength(38);
  });

  it('mochila dos meninos bate com a lista', () => {
    expect(textos('meninos', 'mochila')).toEqual([
      '3 Camisetas', '2 Calças', '1 Lenço do clube', '5 Cuecas',
      '1 Kit de higiene em frascos pequenos para 2 banhos', '1 Creme dental',
      '1 Escova de dente', '1 Papel higiênico', '1 Lenço umedecido', '1 Álcool 70',
      '1 Toalha', '1 Chinelo', '1 Garrafa de água', '- Remédios de uso contínuo',
    ]);
  });

  it('mochila das meninas troca cuecas e acrescenta 3 itens', () => {
    const m = textos('meninas', 'mochila');
    expect(m).toContain('5 Calcinhas');
    expect(m).not.toContain('5 Cuecas');
    expect(m).toEqual(expect.arrayContaining(['2 Tops', '1 Absorventes', '1 Protetor diário']));
    expect(m).toHaveLength(17);
  });

  it('peça de banho da volta muda por aba', () => {
    expect(textos('meninos', 'volta')).toEqual(['1 Calção de banho', '1 Camiseta com proteção UV', '1 Protetor solar']);
    expect(textos('meninas', 'volta')).toEqual(['1 Maiô', '1 Camiseta com proteção UV', '1 Protetor solar']);
  });

  it('roupas da mala: diferenças de meninas', () => {
    expect(textos('meninos', 'roupas')).toContain('20 Cuecas');
    expect(textos('meninas', 'roupas')).toContain('20 Calcinhas');
    const sapatilha = itensDaAba('meninas').find((i) => i.id === 'roupas-sapatilha');
    expect(sapatilha?.texto).toBe('Sapato ou sapatilha');
    expect(sapatilha?.obs).toBe('Não esquecer a meia branca');
  });

  it('só remédios é opcional', () => {
    expect(itens.filter((i) => i.opcional).map((i) => i.id)).toEqual(['mochila-remedios']);
  });

  it('listas agrupam seções', () => {
    expect(itensDaLista('mochila', itensDaAba('meninos'))).toHaveLength(17);
    expect(itensDaLista('mala', itensDaAba('meninos'))).toHaveLength(18);
  });

  it('unidade é só informativa', () => {
    expect(itensUnidade).toEqual(['Balde retrátil', 'Varal para peças íntimas', 'Amaciante', 'Pomada', "Pasta d'água"]);
  });
});
```

- [ ] **Passo 2: rodar e ver falhar**

Run: `npm test`
Expected: FAIL, `Cannot find module './checklist'`.

- [ ] **Passo 3: implementar**

```ts
// src/data/checklist.ts
// ─────────────────────────────────────────────────────────────
// LISTAS DA VIAGEM. A diretoria edita só este arquivo.
// • id: nunca mude o id de um item existente (é ele que guarda a marcação).
// • qtd: número, ou null quando não há quantidade.
// • genero: 'todos', 'meninos' ou 'meninas'.
// • secao: 'mochila' | 'volta' | 'roupas' | 'higiene' | 'acampamento'.
// • opcional: true mostra o botão "Não preciso".
// ─────────────────────────────────────────────────────────────

export type Aba = 'meninos' | 'meninas';
export type Genero = 'todos' | Aba;
export type Secao = 'mochila' | 'volta' | 'roupas' | 'higiene' | 'acampamento';
export type Lista = 'mochila' | 'mala';

export interface Item {
  id: string;
  qtd: number | null;
  texto: string;
  obs?: string;
  genero: Genero;
  secao: Secao;
  opcional?: boolean;
}

export const itens: Item[] = [
  // MOCHILA (vai no ônibus, ida e volta)
  { id: 'mochila-camisetas', qtd: 3, texto: 'Camisetas', obs: 'Definir quais na reunião de sábado', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-calcas', qtd: 2, texto: 'Calças', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-lenco-clube', qtd: 1, texto: 'Lenço do clube', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-cuecas', qtd: 5, texto: 'Cuecas', genero: 'meninos', secao: 'mochila' },
  { id: 'mochila-calcinhas', qtd: 5, texto: 'Calcinhas', genero: 'meninas', secao: 'mochila' },
  { id: 'mochila-tops', qtd: 2, texto: 'Tops', genero: 'meninas', secao: 'mochila' },
  { id: 'mochila-absorventes', qtd: 1, texto: 'Absorventes', genero: 'meninas', secao: 'mochila' },
  { id: 'mochila-protetor-diario', qtd: 1, texto: 'Protetor diário', genero: 'meninas', secao: 'mochila' },
  { id: 'mochila-kit-higiene', qtd: 1, texto: 'Kit de higiene em frascos pequenos para 2 banhos', obs: 'Shampoo, condicionador e sabonete líquido', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-creme-dental', qtd: 1, texto: 'Creme dental', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-escova', qtd: 1, texto: 'Escova de dente', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-papel-higienico', qtd: 1, texto: 'Papel higiênico', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-lenco-umedecido', qtd: 1, texto: 'Lenço umedecido', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-alcool', qtd: 1, texto: 'Álcool 70', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-toalha', qtd: 1, texto: 'Toalha', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-chinelo', qtd: 1, texto: 'Chinelo', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-garrafa', qtd: 1, texto: 'Garrafa de água', obs: 'Não pode ser de ferro', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-remedios', qtd: null, texto: 'Remédios de uso contínuo', obs: 'Se usar, leve com a receita e avise a diretoria', genero: 'todos', secao: 'mochila', opcional: true },

  // PARA A VOLTA (passeio): vai na mala na ida, passa para a mochila antes da volta
  { id: 'volta-calcao', qtd: 1, texto: 'Calção de banho', genero: 'meninos', secao: 'volta' },
  { id: 'volta-maio', qtd: 1, texto: 'Maiô', genero: 'meninas', secao: 'volta' },
  { id: 'volta-camiseta-uv', qtd: 1, texto: 'Camiseta com proteção UV', genero: 'todos', secao: 'volta' },
  { id: 'volta-protetor-solar', qtd: 1, texto: 'Protetor solar', genero: 'todos', secao: 'volta' },

  // MALA · ROUPAS
  { id: 'roupas-camisetas', qtd: 5, texto: 'Camisetas dos Escudeiros de Cristo', obs: 'No mínimo', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-calcas', qtd: 5, texto: 'Calças ou shorts', obs: 'No mínimo', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-pijamas', qtd: 2, texto: 'Pijamas', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-gala', qtd: 1, texto: 'Uniforme de gala completo com lenço', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-cuecas', qtd: 20, texto: 'Cuecas', genero: 'meninos', secao: 'roupas' },
  { id: 'roupas-calcinhas', qtd: 20, texto: 'Calcinhas', genero: 'meninas', secao: 'roupas' },
  { id: 'roupas-meias', qtd: 10, texto: 'Pares de meia', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-tenis', qtd: 1, texto: 'Tênis extra', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-sapato', qtd: 1, texto: 'Sapato', genero: 'meninos', secao: 'roupas' },
  { id: 'roupas-sapatilha', qtd: 1, texto: 'Sapato ou sapatilha', obs: 'Não esquecer a meia branca', genero: 'meninas', secao: 'roupas' },
  { id: 'roupas-toalha', qtd: 1, texto: 'Toalha', genero: 'todos', secao: 'roupas' },

  // MALA · HIGIENE
  { id: 'higiene-shampoo', qtd: 1, texto: 'Shampoo', obs: 'Embalado', genero: 'todos', secao: 'higiene' },
  { id: 'higiene-condicionador', qtd: 1, texto: 'Condicionador', obs: 'Embalado', genero: 'todos', secao: 'higiene' },
  { id: 'higiene-sabonete-liquido', qtd: 1, texto: 'Sabonete líquido', obs: 'Embalado', genero: 'todos', secao: 'higiene' },
  { id: 'higiene-saboneteira', qtd: 1, texto: 'Sabonete em saboneteira', obs: 'Para lavar roupa, se precisar', genero: 'todos', secao: 'higiene' },
  { id: 'higiene-creme-dental', qtd: 1, texto: 'Creme dental', genero: 'todos', secao: 'higiene' },
  { id: 'higiene-escova', qtd: 1, texto: 'Escova de dente', genero: 'todos', secao: 'higiene' },

  // MALA · ÁREA DE ACAMPAMENTO
  { id: 'acampamento-colchonete', qtd: 1, texto: 'Colchonete', obs: 'No máximo 70 cm de largura', genero: 'todos', secao: 'acampamento' },
  { id: 'acampamento-lencol', qtd: 1, texto: 'Lençol', genero: 'todos', secao: 'acampamento' },
  { id: 'acampamento-cadeira', qtd: 1, texto: 'Cadeira ou banquinho', genero: 'todos', secao: 'acampamento' },
];

/** Itens da unidade: o conselheiro organiza. Só informativo, não conta na barra. */
export const itensUnidade: string[] = ['Balde retrátil', 'Varal para peças íntimas', 'Amaciante', 'Pomada', "Pasta d'água"];

/** Títulos e avisos dos grupos. */
export const grupos: Record<Secao, { titulo: string; aviso?: string }> = {
  mochila: { titulo: 'Mochila' },
  volta: { titulo: 'Para a volta (passeio)', aviso: 'Vai na mala na ida. Passe para a mochila antes da volta.' },
  roupas: { titulo: 'Roupas' },
  higiene: { titulo: 'Higiene' },
  acampamento: { titulo: 'Área de acampamento' },
};

/** Quais seções formam cada lista, na ordem em que aparecem. */
export const listas: Record<Lista, Secao[]> = {
  mochila: ['mochila', 'volta'],
  mala: ['roupas', 'higiene', 'acampamento'],
};

export function itensDaAba(aba: Aba): Item[] {
  return itens.filter((i) => i.genero === 'todos' || i.genero === aba);
}

export function itensDaLista(lista: Lista, daAba: Item[]): Item[] {
  return daAba.filter((i) => listas[lista].includes(i.secao));
}
```

- [ ] **Passo 4: rodar e ver passar**

Run: `npm test`
Expected: PASS, 9 testes.

- [ ] **Passo 5: commit**

```bash
git add src/data && git commit -m "feat: dados do checklist com testes"
```

---

### Tarefa 2: Plano de camisetas

**Arquivos:** criar `src/data/camisetas.ts`.

- [ ] **Passo 1: implementar** (dado estático, verificado pelo tsc e pela validação visual)

```ts
// src/data/camisetas.ts
export type Camiseta = 'escudeiros' | 'especial' | 'campo';

export interface Passo {
  texto: string;
  camiseta: Camiseta | null; // null = momento sem troca (ex.: passeio)
  obs?: string;
}

export const camisetas: { titulo: string; passos: Passo[] }[] = [
  {
    titulo: 'Ida',
    passos: [
      { texto: 'Sair com a camiseta dos Escudeiros', camiseta: 'escudeiros' },
      { texto: '1ª troca: camiseta especial', camiseta: 'especial' },
      { texto: '2ª troca: camiseta dos Escudeiros', camiseta: 'escudeiros', obs: 'É com ela que vamos chegar no Campori' },
    ],
  },
  {
    titulo: 'Volta',
    passos: [
      { texto: 'Sair com a camiseta dos Escudeiros', camiseta: 'escudeiros' },
      { texto: 'Passeio', camiseta: null },
      { texto: 'Sair do passeio com a camiseta dos Escudeiros', camiseta: 'escudeiros' },
      { texto: '1ª troca: camiseta especial', camiseta: 'especial' },
      { texto: '2ª troca: camiseta de campo', camiseta: 'campo' },
    ],
  },
];

export const nomesCamiseta: Record<Camiseta, string> = {
  escudeiros: 'Escudeiros',
  especial: 'Especial',
  campo: 'Campo',
};
```

- [ ] **Passo 2:** `npx tsc --noEmit` → sem erros. Commit: `git add src/data/camisetas.ts && git commit -m "feat: plano de camisetas"`

---

### Tarefa 3: Estado salvo no aparelho

**Arquivos:** criar `src/state/estado.ts`, `src/state/estado.test.ts`.

- [ ] **Passo 1: teste que falha**

```ts
// src/state/estado.test.ts
import { describe, it, expect } from 'vitest';
import { carregar, salvar, chave, type Armazem } from './estado';
import { itensDaAba } from '../data/checklist';

function memoria(): Armazem & { dados: Record<string, string> } {
  const dados: Record<string, string> = {};
  return {
    dados,
    getItem: (k) => (k in dados ? dados[k] : null),
    setItem: (k, v) => { dados[k] = v; },
  };
}

const meninos = itensDaAba('meninos');

describe('estado', () => {
  it('chave por aba', () => {
    expect(chave('meninos')).toBe('checklist-campori-v1-meninos');
    expect(chave('meninas')).toBe('checklist-campori-v1-meninas');
  });

  it('salva e carrega', () => {
    const s = memoria();
    salvar('meninos', { 'mochila-calcas': 'marcado' }, s);
    expect(carregar('meninos', meninos, s)).toEqual({ 'mochila-calcas': 'marcado' });
  });

  it('abas são independentes', () => {
    const s = memoria();
    salvar('meninos', { 'mochila-calcas': 'marcado' }, s);
    expect(carregar('meninas', itensDaAba('meninas'), s)).toEqual({});
  });

  it('ignora ids removidos, valores inválidos e "nao-preciso" em item não opcional', () => {
    const s = memoria();
    s.setItem(chave('meninos'), JSON.stringify({
      'item-que-saiu': 'marcado',
      'mochila-calcas': 'talvez',
      'mochila-toalha': 'nao-preciso',
      'mochila-remedios': 'nao-preciso',
      'mochila-chinelo': 'marcado',
    }));
    expect(carregar('meninos', meninos, s)).toEqual({ 'mochila-remedios': 'nao-preciso', 'mochila-chinelo': 'marcado' });
  });

  it('JSON quebrado vira estado vazio', () => {
    const s = memoria();
    s.setItem(chave('meninos'), '{quebrado');
    expect(carregar('meninos', meninos, s)).toEqual({});
  });

  it('sem storage: não quebra', () => {
    expect(carregar('meninos', meninos, null)).toEqual({});
    expect(() => salvar('meninos', { 'mochila-calcas': 'marcado' }, null)).not.toThrow();
  });

  it('storage que lança erro: não quebra', () => {
    const ruim: Armazem = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
    expect(carregar('meninos', meninos, ruim)).toEqual({});
    expect(() => salvar('meninos', {}, ruim)).not.toThrow();
  });
});
```

- [ ] **Passo 2:** `npm test` → FAIL (`./estado` não existe).

- [ ] **Passo 3: implementar**

```ts
// src/state/estado.ts
import type { Aba, Item } from '../data/checklist';

export type Marca = 'marcado' | 'nao-preciso';
export type Estado = Record<string, Marca>;
export type Armazem = Pick<Storage, 'getItem' | 'setItem'>;

export const chave = (aba: Aba) => `checklist-campori-v1-${aba}`;

/** localStorage se existir e aceitar escrita; senão null (a página funciona, só não lembra). */
export function armazemSeguro(): Armazem | null {
  try {
    const s = window.localStorage;
    s.setItem('__teste', '1');
    s.removeItem('__teste');
    return s;
  } catch {
    return null;
  }
}

export function carregar(aba: Aba, itensDaAba: Item[], s: Armazem | null): Estado {
  if (!s) return {};
  let bruto: unknown;
  try {
    bruto = JSON.parse(s.getItem(chave(aba)) ?? '{}');
  } catch {
    return {};
  }
  if (!bruto || typeof bruto !== 'object') return {};
  const porId = new Map(itensDaAba.map((i) => [i.id, i]));
  const estado: Estado = {};
  for (const [id, valor] of Object.entries(bruto as Record<string, unknown>)) {
    const item = porId.get(id);
    if (!item) continue;
    if (valor === 'marcado') estado[id] = 'marcado';
    else if (valor === 'nao-preciso' && item.opcional) estado[id] = 'nao-preciso';
  }
  return estado;
}

export function salvar(aba: Aba, estado: Estado, s: Armazem | null): void {
  if (!s) return;
  try {
    s.setItem(chave(aba), JSON.stringify(estado));
  } catch {
    /* cheio ou bloqueado: segue sem salvar */
  }
}
```

- [ ] **Passo 4:** `npm test` → PASS.
- [ ] **Passo 5:** `git add src/state && git commit -m "feat: estado salvo por aba com testes"`

---

### Tarefa 4: Progresso e faixas de cor

**Arquivos:** criar `src/state/progresso.ts`, `src/state/progresso.test.ts`.

- [ ] **Passo 1: teste que falha**

```ts
// src/state/progresso.test.ts
import { describe, it, expect } from 'vitest';
import { calcular, faixaDe, deveCelebrar } from './progresso';
import { itensDaAba } from '../data/checklist';

describe('faixaDe', () => {
  it.each([
    [0, 'vermelho'], [25, 'vermelho'], [26, 'amarelo'], [75, 'amarelo'],
    [76, 'azul'], [99, 'azul'], [100, 'completo'],
  ])('%i%% → %s', (pct, faixa) => expect(faixaDe(pct)).toBe(faixa));
});

describe('calcular', () => {
  const itens = itensDaAba('meninos');

  it('vazio', () => {
    expect(calcular(itens, {})).toEqual({ total: 35, resolvidos: 0, pct: 0, faixa: 'vermelho' });
  });

  it('"nao-preciso" conta como resolvido', () => {
    expect(calcular(itens, { 'mochila-remedios': 'nao-preciso' }).resolvidos).toBe(1);
  });

  it('arredonda para baixo: 34 de 35 não vira 100', () => {
    const estado = Object.fromEntries(itens.slice(1).map((i) => [i.id, 'marcado' as const]));
    const p = calcular(itens, estado);
    expect(p.pct).toBe(97);
    expect(p.faixa).toBe('azul');
  });

  it('todos marcados → completo', () => {
    const estado = Object.fromEntries(itens.map((i) => [i.id, 'marcado' as const]));
    expect(calcular(itens, estado)).toMatchObject({ pct: 100, faixa: 'completo' });
  });
});

describe('deveCelebrar', () => {
  it('só na passagem para 100', () => {
    expect(deveCelebrar(97, 100)).toBe(true);
    expect(deveCelebrar(100, 100)).toBe(false);
    expect(deveCelebrar(50, 97)).toBe(false);
  });
});
```

- [ ] **Passo 2:** `npm test` → FAIL.

- [ ] **Passo 3: implementar**

```ts
// src/state/progresso.ts
import type { Item } from '../data/checklist';
import type { Estado } from './estado';

export type Faixa = 'vermelho' | 'amarelo' | 'azul' | 'completo';

export interface Progresso {
  total: number;
  resolvidos: number;
  pct: number;
  faixa: Faixa;
}

export function faixaDe(pct: number): Faixa {
  if (pct >= 100) return 'completo';
  if (pct > 75) return 'azul';
  if (pct > 25) return 'amarelo';
  return 'vermelho';
}

export function calcular(itens: Item[], estado: Estado): Progresso {
  const total = itens.length;
  const resolvidos = itens.filter((i) => estado[i.id]).length;
  // floor: 100% só quando tudo está resolvido
  const pct = total === 0 ? 0 : Math.floor((resolvidos * 100) / total);
  return { total, resolvidos, pct, faixa: faixaDe(pct) };
}

export const deveCelebrar = (antes: number, depois: number) => antes < 100 && depois === 100;
```

- [ ] **Passo 4:** `npm test` → PASS.
- [ ] **Passo 5:** `git add src/state && git commit -m "feat: cálculo da barra e faixas"`

---

### Tarefa 5: Aba inicial e links

**Arquivos:** criar `src/state/aba.ts`, `src/state/aba.test.ts`.

- [ ] **Passo 1: teste que falha**

```ts
// src/state/aba.test.ts
import { describe, it, expect } from 'vitest';
import { abaInicial, abaDoHash, linkWhatsApp, CHAVE_ABA } from './aba';

const com = (v: string | null) => ({ getItem: (k: string) => (k === CHAVE_ABA ? v : null), setItem: () => {} });

describe('aba', () => {
  it('hash manda', () => expect(abaInicial('#meninas', com('meninos'))).toBe('meninas'));
  it('sem hash usa a salva', () => expect(abaInicial('', com('meninas'))).toBe('meninas'));
  it('hash inválido e nada salvo → meninos', () => expect(abaInicial('#xyz', com(null))).toBe('meninos'));
  it('sem storage → meninos', () => expect(abaInicial('', null)).toBe('meninos'));
  it('abaDoHash', () => {
    expect(abaDoHash('#meninos')).toBe('meninos');
    expect(abaDoHash('#outra')).toBeNull();
  });
  it('link do WhatsApp', () => {
    expect(linkWhatsApp('https://x.github.io/c/#meninas')).toBe(
      'https://wa.me/?text=' + encodeURIComponent('Checklist da viagem ao Campori: https://x.github.io/c/#meninas'),
    );
  });
});
```

- [ ] **Passo 2:** `npm test` → FAIL.

- [ ] **Passo 3: implementar**

```ts
// src/state/aba.ts
import type { Aba } from '../data/checklist';
import type { Armazem } from './estado';

export const CHAVE_ABA = 'checklist-campori-v1-aba';

export function abaDoHash(hash: string): Aba | null {
  const h = hash.replace(/^#/, '');
  return h === 'meninos' || h === 'meninas' ? h : null;
}

export function abaInicial(hash: string, s: Armazem | null): Aba {
  const doHash = abaDoHash(hash);
  if (doHash) return doHash;
  try {
    const salva = s?.getItem(CHAVE_ABA);
    if (salva === 'meninos' || salva === 'meninas') return salva;
  } catch {
    /* ignora */
  }
  return 'meninos';
}

export function salvarAba(aba: Aba, s: Armazem | null): void {
  try {
    s?.setItem(CHAVE_ABA, aba);
  } catch {
    /* ignora */
  }
}

export function linkDaAba(aba: Aba): string {
  return `${location.origin}${location.pathname}#${aba}`;
}

export function linkWhatsApp(link: string): string {
  return 'https://wa.me/?text=' + encodeURIComponent(`Checklist da viagem ao Campori: ${link}`);
}
```

- [ ] **Passo 4:** `npm test` → PASS.
- [ ] **Passo 5:** `git add src/state && git commit -m "feat: aba inicial e links de compartilhar"`

---

### Tarefa 6: Fontes e tokens

**Arquivos:** criar `scripts/baixar-fontes.mjs`, `src/styles/tokens.css`, `src/styles/base.css`.

- [ ] **Passo 1: script de fontes**

```js
// scripts/baixar-fontes.mjs: baixa só o subset latin (cobre acentos do português)
import { mkdir, writeFile } from 'node:fs/promises';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const G = 'https://fonts.googleapis.com/css2?display=swap&family=';
const fontes = [
  { arquivo: 'archivo-125-800.woff2', familia: 'Archivo:wdth,wght@125,800' },
  { arquivo: 'atkinson-next-400.woff2', familia: 'Atkinson+Hyperlegible+Next:wght@400', reserva: 'Atkinson+Hyperlegible:wght@400' },
  { arquivo: 'atkinson-next-700.woff2', familia: 'Atkinson+Hyperlegible+Next:wght@700', reserva: 'Atkinson+Hyperlegible:wght@700' },
];

async function urlLatin(familia) {
  const r = await fetch(G + familia, { headers: { 'User-Agent': UA } });
  if (!r.ok) return null;
  const bloco = (await r.text()).split('/* latin */')[1];
  return bloco?.match(/url\((https:[^)]+\.woff2)\)/)?.[1] ?? null;
}

await mkdir('public/fonts', { recursive: true });
for (const f of fontes) {
  let url = await urlLatin(f.familia);
  if (!url && f.reserva) {
    console.warn(`${f.familia} indisponível, usando ${f.reserva}`);
    url = await urlLatin(f.reserva);
  }
  if (!url) throw new Error(`Não achei woff2 latin para ${f.arquivo}`);
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  await writeFile(`public/fonts/${f.arquivo}`, buf);
  console.log(`${f.arquivo}: ${(buf.length / 1024).toFixed(1)} KB`);
}
```

Run: `npm run fontes`
Expected: três arquivos em `public/fonts`, cada um < 60 KB. Se cair na reserva, anotar em `DECISOES.md`.

- [ ] **Passo 2: tokens.css**

```css
/* src/styles/tokens.css */
@font-face {
  font-family: 'Archivo Etiqueta';
  src: url('/fonts/archivo-125-800.woff2') format('woff2');
  font-weight: 800;
  font-stretch: 125%;
  font-display: swap;
}
@font-face {
  font-family: 'Atkinson';
  src: url('/fonts/atkinson-next-400.woff2') format('woff2');
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: 'Atkinson';
  src: url('/fonts/atkinson-next-700.woff2') format('woff2');
  font-weight: 700;
  font-display: swap;
}

:root {
  color-scheme: light dark;

  --azul: #3b5b8a;
  --azul-campo: #3b5b8a;   /* campo do topo e faixas */
  --azul-texto: #3b5b8a;   /* títulos sobre papel */
  --amarelo: #f2b33d;
  --vermelho: #d6453d;
  --campo: #a39578;
  --fundo: #eef2f7;
  --papel: #ffffff;
  --tinta: #17233a;
  --tinta-2: #4a5872;
  --sobre-azul: #ffffff;

  --f-titulo: 'Archivo Etiqueta', 'Arial Black', system-ui, sans-serif;
  --f-texto: 'Atkinson', system-ui, -apple-system, 'Segoe UI', sans-serif;

  --t-pequeno: 0.875rem;                         /* 14 */
  --t-corpo: clamp(1.0625rem, 1rem + 0.25vw, 1.125rem); /* 17–18 */
  --t-qtd: 1.75rem;                              /* 28 */
  --t-secao: clamp(2.5rem, 1.6rem + 4vw, 5rem);
  --t-h1: clamp(2.75rem, 1.8rem + 4.6vw, 4.5rem);

  --gutter: 16px;
  --raio: 6px;
  --toque: 44px;
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --rapido: 150ms;
  --medio: 300ms;
}

@media (min-width: 768px) {
  :root { --gutter: 32px; }
}

@media (prefers-color-scheme: dark) {
  :root {
    --azul-campo: #2e4a73;
    --azul-texto: #9db8e3;
    --vermelho: #e2605a;
    --fundo: #111a27;
    --papel: #1b2638;
    --tinta: #e9eef6;
    --tinta-2: #aeb9cb;
  }
}
```

- [ ] **Passo 3: base.css**

```css
/* src/styles/base.css */
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  background: var(--fundo);
  color: var(--tinta);
  font: 400 var(--t-corpo) / 1.5 var(--f-texto);
  overflow-x: hidden;
}
h1, h2, h3 { margin: 0; font-family: var(--f-titulo); font-weight: 800; font-stretch: 125%; line-height: 0.92; letter-spacing: -0.02em; }
p, ul, ol { margin: 0; }
ul, ol { padding: 0; list-style: none; }
button { font: inherit; color: inherit; }
:focus-visible { outline: 3px solid var(--amarelo); outline-offset: 3px; }
.vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.num { font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; }
}
```

- [ ] **Passo 4:** importar em `main.ts` (`import './styles/tokens.css'; import './styles/base.css';`), `npm run build` → OK.
- [ ] **Passo 5: conferir caminhos em subpasta** (o Pages serve em `/<repo>/`): `npx vite build --base=/teste/ && npx vite preview --base=/teste/` e abrir `http://localhost:4173/teste/` com a aba Network: as fontes precisam carregar sem 404. Se falharem, mover os woff2 para `src/assets/fonts/` e referenciá-los por caminho relativo no CSS (o Vite reescreve e põe hash). Commit: `git add -A && git commit -m "feat: fontes locais e tokens"`

---

### Tarefa 7: Script de screenshots

**Arquivos:** criar `scripts/shots.mjs`.

- [ ] **Passo 1: implementar**

```js
// scripts/shots.mjs: node scripts/shots.mjs [url] [pasta] [secao-css]
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const url = process.argv[2] ?? 'http://localhost:5173/';
const pasta = process.argv[3] ?? '.shots';
const seletor = process.argv[4]; // opcional: fotografa só uma seção
const larguras = [360, 390, 768, 1440];

await mkdir(pasta, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' }));
let problemas = 0;
for (const tema of ['light', 'dark']) {
  for (const aba of ['meninos', 'meninas']) {
    for (const w of larguras) {
      const page = await browser.newPage({ viewport: { width: w, height: 900 }, colorScheme: tema });
      const erros = [];
      page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
      page.on('pageerror', (e) => erros.push(e.message));
      page.on('response', (r) => r.status() >= 400 && erros.push(`${r.status()} ${r.url()}`));
      await page.goto(`${url}#${aba}`, { waitUntil: 'networkidle' });
      const horizontal = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      const nome = `${pasta}/${aba}-${tema}-${w}${seletor ? '-secao' : ''}.png`;
      if (seletor) await page.locator(seletor).screenshot({ path: nome });
      else await page.screenshot({ path: nome, fullPage: true });
      if (horizontal || erros.length) problemas++;
      console.log(`${nome} ${horizontal ? 'SCROLL HORIZONTAL' : 'ok'} ${erros.join(' | ')}`);
      await page.close();
    }
  }
}
await browser.close();
process.exit(problemas ? 1 : 0);
```

- [ ] **Passo 2:** adicionar `.shots/` e `.lighthouse/` ao `.gitignore`. Com `npm run dev` rodando: `npm run shots` → 16 PNGs, todas "ok". Commit.

---

### Tarefa 8: Topo (etiqueta de bagagem + faixa dos 12 dias + abas)

Skills: **design-taste-frontend** (composição da etiqueta), **frontend-design** (hierarquia). GSAP não entra: o topo não tem animação de entrada (é o LCP).

**Arquivos:** modificar `index.html`; criar `src/styles/componentes.css`.

- [ ] **Passo 1: sprite SVG (no início do `<body>`)**

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-mochila" viewBox="0 0 24 24"><path d="M8.5 7V5.5A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.5V7"/><rect x="5" y="7" width="14" height="14" rx="3"/><path d="M5 12h14M9 21v-5h6v5"/></symbol>
  <symbol id="i-mala" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4.5h6V7M8 7v13M16 7v13"/></symbol>
  <symbol id="i-onibus" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="15" rx="2.5"/><path d="M4 11h16M8 6.5h8M7 18v2.5M17 18v2.5"/><circle cx="8" cy="14.5" r="1"/><circle cx="16" cy="14.5" r="1"/></symbol>
  <symbol id="i-barraca" viewBox="0 0 24 24"><path d="M3 20 12 4l9 16H3zM12 12.5 9 20M12 12.5l3 7.5"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
</svg>
```

Ícones são `<svg class="ico"><use href="#i-mala"/></svg>` com `fill:none; stroke:currentColor; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round`.

- [ ] **Passo 2: marcação do topo**

```html
<header class="topo">
  <div class="etiqueta">
    <span class="etiqueta__furo" aria-hidden="true"></span>
    <p class="etiqueta__clube">Escudeiros de Cristo · Campori Barretos</p>
    <h1 class="etiqueta__titulo">Checklist da viagem</h1>
    <p class="etiqueta__texto">Marque o que já está guardado. O progresso fica salvo neste celular.</p>
    <div class="etiqueta__canhoto">
      <ol class="dias" aria-label="Os 12 dias da viagem">
        <li class="dias__fase dias__fase--mochila" style="--n:3">
          <span class="dias__blocos" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="dias__rotulo"><svg class="ico"><use href="#i-onibus"/></svg>Ônibus · mochila</span>
          <span class="dias__quando">Dias 1 a 3</span>
        </li>
        <li class="dias__fase dias__fase--mala" style="--n:6">
          <span class="dias__blocos" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
          <span class="dias__rotulo"><svg class="ico"><use href="#i-barraca"/></svg>Campori · mala</span>
          <span class="dias__quando">Dias 4 a 9</span>
        </li>
        <li class="dias__fase dias__fase--mochila" style="--n:3">
          <span class="dias__blocos" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="dias__rotulo"><svg class="ico"><use href="#i-onibus"/></svg>Ônibus · mochila</span>
          <span class="dias__quando">Dias 10 a 12</span>
        </li>
      </ol>
    </div>
  </div>
  <p class="topo__saida">Saída de Porto Velho em 2 de janeiro de 2027. A mala vai no bagageiro e não abre na estrada.</p>
</header>
```

- [ ] **Passo 3: CSS estrutural (componentes.css)**

```css
.ico { width: 1.25em; height: 1.25em; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; flex: none; }

.topo { background: var(--azul-campo); color: var(--sobre-azul); padding: 24px var(--gutter) 20px; }
.etiqueta {
  position: relative; background: var(--papel); color: var(--tinta);
  padding: 28px 20px 0 56px; max-width: 720px;
  /* cantos de cima cortados, como etiqueta de bagagem */
  clip-path: polygon(22px 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%, 0 22px);
  border-radius: 0 0 var(--raio) var(--raio);
}
.etiqueta__furo { position: absolute; left: 20px; top: 34px; width: 18px; height: 18px; border-radius: 50%; background: var(--azul-campo); box-shadow: 0 0 0 4px var(--amarelo); }
.etiqueta__clube { font-weight: 700; color: var(--azul-texto); }
.etiqueta__titulo { font-size: var(--t-h1); color: var(--azul-texto); margin-top: 8px; max-width: 9ch; }
.etiqueta__texto { margin-top: 12px; max-width: 34ch; }
.etiqueta__canhoto {
  margin: 24px -20px 0 -56px; padding: 18px 20px 20px;
  /* picote: pontos redondos de 5px */
  background-image: radial-gradient(circle, var(--fundo) 2.5px, transparent 3px);
  background-size: 14px 10px; background-repeat: repeat-x; background-position: 0 0;
}
.dias { display: grid; grid-template-columns: 3fr 6fr 3fr; gap: 6px; }
.dias__blocos { display: grid; grid-template-columns: repeat(var(--n), 1fr); gap: 4px; }
.dias__blocos i { aspect-ratio: 1; border-radius: 3px; }
.dias__fase--mochila i { background: var(--amarelo); }
.dias__fase--mala i { background: var(--azul); }
.dias__rotulo { display: flex; gap: 4px; align-items: center; margin-top: 8px; font-size: var(--t-pequeno); font-weight: 700; line-height: 1.2; }
.dias__quando { display: block; font-size: var(--t-pequeno); color: var(--tinta-2); }
.topo__saida { margin-top: 16px; max-width: 60ch; }
```

> Nota: o `radial-gradient` do picote desenha pontos sólidos (técnica de picote prevista pela direção), não é gradiente decorativo. Se o inspetor reclamar, trocar por `<svg>` com círculos.

- [ ] **Passo 4: verificar**

Com `npm run dev`: `node scripts/shots.mjs http://localhost:5173/ .shots .topo`
Conferir nas imagens 360/390/1440, claro e escuro: h1 em até 2 linhas; a faixa cabe sem scroll horizontal em 360; rótulos legíveis (≥ 14px); contraste do texto sobre papel e sobre azul. Criticar, corrigir, refotografar e **mostrar ao usuário**.

- [ ] **Passo 5:** commit `feat: topo em forma de etiqueta com faixa dos 12 dias`

---

### Tarefa 9: Abas e barra fixa

Skills: **emil-design-eng** (troca de aba só por opacidade, barra de 300 ms).

**Arquivos:** modificar `index.html`; criar `src/ui/barra.ts`; modificar `src/main.ts`, `componentes.css`.

- [ ] **Passo 1: marcação (logo após `</header>`)**

```html
<div class="painel">
  <div class="abas" role="group" aria-label="Escolha a lista">
    <button type="button" class="aba" data-aba="meninos" aria-pressed="true">Meninos</button>
    <button type="button" class="aba" data-aba="meninas" aria-pressed="false">Meninas</button>
  </div>
  <div class="barra" data-faixa="vermelho">
    <div class="barra__trilha" role="progressbar" aria-label="Bagagem pronta" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
      <div class="barra__cheio"></div>
    </div>
    <p class="barra__texto">
      <strong class="barra__pct num">0%</strong>
      <span class="barra__selo" hidden><svg class="ico"><use href="#i-check"/></svg></span>
      <span class="barra__conta num">0 de 35 itens</span>
      <button type="button" class="barra__ver" hidden>Ver a mala fechando</button>
    </p>
  </div>
</div>
```

- [ ] **Passo 2: CSS**

```css
/* No celular as abas rolam para fora e só a barra fica presa (top negativo = altura das abas). */
.painel { position: sticky; top: calc(-1 * (56px + 12px)); z-index: 5; background: var(--papel); padding: 12px var(--gutter) 10px; }
.abas { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; height: 56px; }
.aba { min-height: var(--toque); border: 0; border-radius: var(--raio); background: var(--fundo); font-weight: 700; font-size: 1.125rem; cursor: pointer; transition: background-color var(--rapido) var(--ease-out), transform var(--rapido) var(--ease-out); }
.aba[aria-pressed='true'] { background: var(--azul); color: #fff; }
.aba:active { transform: scale(0.97); }
.barra { margin-top: 12px; }
.barra__trilha { height: 12px; border-radius: 999px; background: var(--fundo); overflow: hidden; }
.barra__cheio { height: 100%; transform-origin: left; transform: scaleX(0); transition: transform var(--medio) var(--ease-out), background-color var(--medio) var(--ease-out); }
.barra[data-faixa='vermelho'] .barra__cheio { background: var(--vermelho); }
.barra[data-faixa='amarelo'] .barra__cheio { background: var(--amarelo); }
.barra[data-faixa='azul'] .barra__cheio, .barra[data-faixa='completo'] .barra__cheio { background: var(--azul); }
.barra__texto { display: flex; align-items: center; gap: 10px; margin-top: 6px; }
.barra__pct { font-family: var(--f-titulo); font-stretch: 125%; font-size: 1.25rem; }
.barra__selo { display: inline-grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--amarelo); color: var(--tinta); }
.barra__ver { margin-left: auto; min-height: var(--toque); border: 0; border-radius: var(--raio); background: var(--amarelo); color: var(--tinta); font-weight: 700; padding: 0 14px; cursor: pointer; }
@media (min-width: 1024px) {
  .painel { top: 0; display: grid; grid-template-columns: 320px 1fr; gap: 24px; align-items: center; }
  .barra { margin-top: 0; }
}
```

- [ ] **Passo 3: barra.ts**

```ts
// src/ui/barra.ts
import type { Progresso } from '../state/progresso';

export function atualizarBarra(p: Progresso): void {
  const barra = document.querySelector<HTMLElement>('.barra')!;
  const trilha = barra.querySelector<HTMLElement>('.barra__trilha')!;
  const completo = p.faixa === 'completo';
  barra.dataset.faixa = p.faixa;
  trilha.setAttribute('aria-valuenow', String(p.pct));
  trilha.setAttribute('aria-valuetext', completo ? `Completo, ${p.total} de ${p.total} itens` : `${p.pct}%, ${p.resolvidos} de ${p.total} itens`);
  barra.querySelector<HTMLElement>('.barra__cheio')!.style.transform = `scaleX(${p.total ? p.resolvidos / p.total : 0})`;
  barra.querySelector('.barra__pct')!.textContent = completo ? 'Completo' : `${p.pct}%`;
  barra.querySelector('.barra__conta')!.textContent = `${p.resolvidos} de ${p.total} itens`;
  barra.querySelector<HTMLElement>('.barra__selo')!.hidden = !completo;
  barra.querySelector<HTMLElement>('.barra__ver')!.hidden = !completo;
}
```

- [ ] **Passo 4: verificar** em 390 e 1440: rolando, no celular só a barra fica presa; no desktop abas e barra ficam presas. Commit `feat: abas e barra fixa`.

---

### Tarefa 10: Listas (Mochila e Mala) e ligação no main.ts

Skills: **design-taste-frontend** (folha com faixa de cor, palavra-etiqueta gigante), **emil-design-eng** (check desenhado, `scale(0.96)`).

**Arquivos:** criar `src/ui/listas.ts`; modificar `index.html`, `src/main.ts`, `componentes.css`.

- [ ] **Passo 1: contêineres no index.html (após `.painel`)**

```html
<main class="conteudo">
  <section class="folha folha--mochila" aria-labelledby="t-mochila">
    <div class="folha__cabeca">
      <h2 id="t-mochila" class="folha__titulo">Mochila</h2>
      <p class="folha__conta num" data-conta="mochila"></p>
      <span class="folha__pronta" data-pronta="mochila" hidden>Pronta</span>
    </div>
    <p class="folha__sub"><svg class="ico"><use href="#i-mochila"/></svg>Vai com você no ônibus, na ida e na volta.</p>
    <div data-lista="mochila"></div>
  </section>

  <section class="camisetas" aria-labelledby="t-camisetas"></section>

  <section class="folha folha--mala" aria-labelledby="t-mala">
    <div class="folha__cabeca">
      <h2 id="t-mala" class="folha__titulo">Mala</h2>
      <span class="folha__kg">Até 10 kg</span>
      <p class="folha__conta num" data-conta="mala"></p>
      <span class="folha__pronta" data-pronta="mala" hidden>Pronta</span>
    </div>
    <p class="folha__sub"><svg class="ico"><use href="#i-mala"/></svg>Fica no bagageiro e só abre no Campori.</p>
    <div data-lista="mala"></div>
    <aside class="unidade" aria-labelledby="t-unidade"></aside>
  </section>
</main>
```

- [ ] **Passo 2: listas.ts**

```ts
// src/ui/listas.ts
import { grupos, itensDaLista, itensUnidade, listas, type Item, type Lista } from '../data/checklist';
import type { Estado, Marca } from '../state/estado';

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function itemHTML(i: Item, marca: Marca | undefined): string {
  const id = `item-${i.id}`;
  const obs = i.obs ? `<span class="item__obs">${esc(i.obs)}</span>` : '';
  const opcional = i.opcional ? `<span class="item__opcional">Opcional</span>` : '';
  const naoPreciso = i.opcional
    ? `<button type="button" class="item__nao" data-nao="${i.id}" aria-pressed="${marca === 'nao-preciso'}">Não preciso</button>`
    : '';
  return `<li class="item" data-id="${i.id}" data-marca="${marca ?? ''}">
  <input class="item__check vh" type="checkbox" id="${id}" data-item="${i.id}"${marca === 'marcado' ? ' checked' : ''}>
  <label class="item__linha" for="${id}">
    <span class="item__qtd num"${i.qtd === null ? ' aria-hidden="true"' : ''}>${i.qtd ?? '–'}</span>
    <span class="item__texto">${esc(i.texto)} ${opcional}${obs}</span>
    <span class="item__caixa" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
  </label>${naoPreciso}
</li>`;
}

export function renderLista(lista: Lista, daAba: Item[], estado: Estado): void {
  const alvo = document.querySelector<HTMLElement>(`[data-lista="${lista}"]`)!;
  alvo.innerHTML = listas[lista]
    .map((secao, n) => {
      const doGrupo = daAba.filter((i) => i.secao === secao);
      const g = grupos[secao];
      // o primeiro grupo da Mochila não repete o título "Mochila"
      const cabeca = lista === 'mochila' && n === 0 ? '' :
        `<div class="grupo__cabeca"><h3 class="grupo__titulo">${esc(g.titulo)}</h3><span class="grupo__conta num" data-conta-grupo="${secao}"></span></div>
         ${g.aviso ? `<p class="grupo__aviso">${esc(g.aviso)}</p>` : ''}`;
      return `<div class="grupo grupo--${secao}">${cabeca}<ul class="itens">${doGrupo.map((i) => itemHTML(i, estado[i.id])).join('')}</ul></div>`;
    })
    .join('');
}

export function renderUnidade(): void {
  document.querySelector('.unidade')!.innerHTML = `
    <div class="unidade__cabeca"><h3 id="t-unidade" class="grupo__titulo">Itens da unidade</h3>
    <span class="unidade__selo">Responsabilidade do conselheiro</span></div>
    <p class="unidade__texto">O conselheiro da unidade organiza quem leva.</p>
    <ul class="unidade__lista">${itensUnidade.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
}

const completas = new Map<string, boolean>();

/** Atualiza "X de Y" das listas/grupos e o selo "Pronta" (pulso só quando acabou de completar). */
export function atualizarContadores(daAba: Item[], estado: Estado, interativo: boolean): void {
  for (const lista of ['mochila', 'mala'] as const) {
    const doLista = itensDaLista(lista, daAba);
    const feitos = doLista.filter((i) => estado[i.id]).length;
    document.querySelector(`[data-conta="${lista}"]`)!.textContent = `${feitos} de ${doLista.length}`;
    const pronta = feitos === doLista.length;
    const selo = document.querySelector<HTMLElement>(`[data-pronta="${lista}"]`)!;
    selo.hidden = !pronta;
    selo.classList.toggle('pulsa', interativo && pronta && completas.get(lista) === false);
    completas.set(lista, pronta);
  }
  document.querySelectorAll<HTMLElement>('[data-conta-grupo]').forEach((el) => {
    const doGrupo = daAba.filter((i) => i.secao === el.dataset.contaGrupo);
    el.textContent = `${doGrupo.filter((i) => estado[i.id]).length} de ${doGrupo.length}`;
  });
}

export function zerarMemoriaDeCompletas(): void {
  completas.clear();
}

export function atualizarItem(id: string, marca: Marca | undefined): void {
  const li = document.querySelector<HTMLElement>(`.item[data-id="${id}"]`);
  if (!li) return;
  li.dataset.marca = marca ?? '';
  li.querySelector<HTMLInputElement>('.item__check')!.checked = marca === 'marcado';
  li.querySelector('.item__nao')?.setAttribute('aria-pressed', String(marca === 'nao-preciso'));
}
```

- [ ] **Passo 3: main.ts (versão completa, as tarefas 11 a 14 só acrescentam imports já previstos aqui)**

```ts
// src/main.ts
import './styles/tokens.css';
import './styles/base.css';
import './styles/componentes.css';
import './styles/print.css';
import { itensDaAba, type Aba, type Item } from './data/checklist';
import { armazemSeguro, carregar, salvar, type Estado, type Marca } from './state/estado';
import { calcular, deveCelebrar } from './state/progresso';
import { abaDoHash, abaInicial, salvarAba } from './state/aba';
import { atualizarContadores, atualizarItem, renderLista, renderUnidade, zerarMemoriaDeCompletas } from './ui/listas';
import { renderCamisetas } from './ui/camisetas';
import { atualizarBarra } from './ui/barra';
import { iniciarAcoes, atualizarLinks } from './ui/acoes';
import { abrirConclusao } from './celebration/conclusao';

const armazem = armazemSeguro();
const reduz = matchMedia('(prefers-reduced-motion: reduce)');
let aba: Aba = abaInicial(location.hash, armazem);
let itens: Item[] = [];
let estado: Estado = {};
let pctAnterior = 0;

function montarAba(): void {
  itens = itensDaAba(aba);
  estado = carregar(aba, itens, armazem);
  renderLista('mochila', itens, estado);
  renderLista('mala', itens, estado);
  zerarMemoriaDeCompletas();
  document.querySelectorAll<HTMLButtonElement>('.aba').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.aba === aba)));
  atualizarLinks(aba);
  atualizar(false);
}

function atualizar(interativo: boolean): void {
  const p = calcular(itens, estado);
  atualizarBarra(p);
  atualizarContadores(itens, estado, interativo);
  if (interativo && deveCelebrar(pctAnterior, p.pct)) abrirConclusao(document.activeElement as HTMLElement | null);
  pctAnterior = p.pct;
}

function marcar(id: string, marca: Marca | undefined): void {
  if (marca) estado[id] = marca;
  else delete estado[id];
  salvar(aba, estado, armazem);
  atualizarItem(id, marca);
  atualizar(true);
}

async function trocarAba(nova: Aba): Promise<void> {
  if (nova === aba) return;
  const conteudo = document.querySelector<HTMLElement>('.conteudo')!;
  conteudo.classList.add('is-trocando');
  if (!reduz.matches) await new Promise((r) => setTimeout(r, 150));
  aba = nova;
  salvarAba(aba, armazem);
  history.replaceState(null, '', `#${aba}`);
  montarAba();
  conteudo.classList.remove('is-trocando');
}

document.addEventListener('change', (e) => {
  const alvo = e.target as HTMLInputElement;
  if (alvo.matches('.item__check')) marcar(alvo.dataset.item!, alvo.checked ? 'marcado' : undefined);
});

document.addEventListener('click', (e) => {
  const alvo = e.target as HTMLElement;
  const nao = alvo.closest<HTMLButtonElement>('.item__nao');
  if (nao) marcar(nao.dataset.nao!, estado[nao.dataset.nao!] === 'nao-preciso' ? undefined : 'nao-preciso');
  const botaoAba = alvo.closest<HTMLButtonElement>('.aba');
  if (botaoAba) void trocarAba(botaoAba.dataset.aba as Aba);
  if (alvo.closest('.barra__ver')) abrirConclusao(alvo.closest('.barra__ver'));
});

addEventListener('hashchange', () => {
  const doHash = abaDoHash(location.hash);
  if (doHash) void trocarAba(doHash);
});

renderCamisetas();
renderUnidade();
iniciarAcoes({
  desmarcarTudo: () => {
    estado = {};
    salvar(aba, estado, armazem);
    montarAba();
  },
});
salvarAba(aba, armazem);
if (!abaDoHash(location.hash)) history.replaceState(null, '', `#${aba}`);
montarAba();
```

Enquanto as tarefas 11 a 14 não existem, criar os módulos `ui/camisetas.ts`, `ui/acoes.ts`, `celebration/conclusao.ts` e `styles/print.css` com a versão final delas (código nas próximas tarefas) antes de rodar o build.

- [ ] **Passo 4: CSS das folhas e itens**

```css
.conteudo { padding: 24px var(--gutter) 48px; display: grid; gap: 40px; transition: opacity var(--rapido) var(--ease-out); }
.conteudo.is-trocando { opacity: 0; }
@media (min-width: 1024px) {
  .conteudo { grid-template-columns: 1fr 1fr; gap: 32px; align-items: start; max-width: 1376px; margin: 0 auto; }
  .camisetas { grid-column: 1 / -1; order: 3; }
}

.folha { background: var(--papel); border-radius: var(--raio); padding: 20px 16px 24px; border-top: 8px solid var(--amarelo); container-type: inline-size; }
.folha--mala { border-top-color: var(--azul); }
.folha__cabeca { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 12px; }
.folha__titulo { font-size: clamp(2.5rem, 19cqi, 5rem); text-transform: uppercase; color: var(--azul-texto); width: 100%; }
.folha__conta { font-weight: 700; }
.folha__kg { background: var(--amarelo); color: var(--tinta); font-weight: 700; padding: 4px 10px; border-radius: var(--raio); }
.folha__pronta { background: var(--azul); color: #fff; font-weight: 700; padding: 2px 10px; border-radius: 999px; }
.folha__pronta.pulsa { animation: pulso 400ms var(--ease-out) 1; }
@keyframes pulso { 50% { transform: scale(1.12); } }
.folha__sub { display: flex; gap: 8px; align-items: center; margin-top: 8px; color: var(--tinta-2); }

.grupo { margin-top: 28px; }
.grupo__cabeca { display: flex; justify-content: space-between; align-items: center; background: var(--fundo); border-radius: var(--raio); padding: 12px 14px; }
.grupo__titulo { font-size: 1.25rem; }
.grupo__aviso { margin-top: 8px; font-weight: 700; }

.itens { margin-top: 4px; }
.item { display: flex; flex-wrap: wrap; align-items: center; }
.item__linha { flex: 1; display: grid; grid-template-columns: 3.25rem 1fr 32px; align-items: center; gap: 12px; min-height: 56px; padding: 8px 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.item__qtd { font-family: var(--f-titulo); font-stretch: 125%; font-size: var(--t-qtd); color: var(--azul-texto); text-align: right; line-height: 1; }
.item__texto { line-height: 1.3; }
.item__obs { display: block; font-size: var(--t-pequeno); color: var(--tinta-2); margin-top: 2px; }
.item__opcional { font-size: var(--t-pequeno); color: var(--tinta-2); }
.item__caixa { width: 32px; height: 32px; border-radius: var(--raio); background: var(--fundo); display: grid; place-items: center; transition: transform var(--rapido) var(--ease-out), background-color var(--rapido) var(--ease-out); }
.item__caixa svg { width: 22px; height: 22px; fill: none; stroke: var(--tinta); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 24; stroke-dashoffset: 24; }
.item__linha:active .item__caixa { transform: scale(0.96); }
.item__check:checked + .item__linha .item__caixa { background: var(--amarelo); }
.item__check:checked + .item__linha .item__caixa svg { stroke-dashoffset: 0; transition: stroke-dashoffset 200ms var(--ease-out); }
.item__check:checked + .item__linha .item__texto, .item[data-marca='nao-preciso'] .item__texto { opacity: 0.55; }
.item__check:focus-visible + .item__linha .item__caixa { outline: 3px solid var(--azul-texto); outline-offset: 3px; }
.item__nao { margin-left: calc(3.25rem + 12px); min-height: var(--toque); border: 0; border-radius: var(--raio); background: var(--fundo); padding: 0 14px; font-weight: 700; cursor: pointer; }
.item__nao[aria-pressed='true'] { background: var(--azul); color: #fff; }
.unidade { margin-top: 28px; background: var(--fundo); border-radius: var(--raio); padding: 16px; }
.unidade__cabeca { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.unidade__selo { font-size: var(--t-pequeno); font-weight: 700; background: var(--papel); padding: 2px 8px; border-radius: var(--raio); }
.unidade__texto { margin-top: 8px; }
.unidade__lista { margin-top: 8px; padding-left: 1.2em; list-style: disc; }
```

- [ ] **Passo 5: verificar**

`npm run build` OK. Shots 390/1440 das duas abas: quantidade é o maior elemento da linha; marcar desenha o check; desmarcar é instantâneo; toque inteiro da linha ≥ 44px; "Não preciso" funciona. Criticar, corrigir, **mostrar ao usuário**. Commit `feat: listas da mochila e da mala`.

---

### Tarefa 11: Cartão das camisetas

**Arquivos:** criar `src/ui/camisetas.ts`; CSS em `componentes.css`.

- [ ] **Passo 1: implementar**

```ts
// src/ui/camisetas.ts
import { camisetas, nomesCamiseta } from '../data/camisetas';
import { esc } from './listas';

export function renderCamisetas(): void {
  document.querySelector('.camisetas')!.innerHTML = `
    <div class="camisetas__cabeca">
      <h2 id="t-camisetas" class="camisetas__titulo">Qual camiseta usar no ônibus</h2>
      <span class="camisetas__selo">Sugestão da diretoria</span>
    </div>
    <div class="camisetas__trechos">
      ${camisetas.map((t) => `
        <div class="tiquete">
          <h3 class="tiquete__titulo"><svg class="ico"><use href="#i-onibus"/></svg>${esc(t.titulo)}</h3>
          <ol class="tiquete__passos">
            ${t.passos.map((p) => `
              <li class="passo">
                <span class="passo__cor passo__cor--${p.camiseta ?? 'nenhuma'}" aria-hidden="true"></span>
                <span>${esc(p.texto)}${p.camiseta ? ` <span class="vh">(camiseta ${nomesCamiseta[p.camiseta]})</span>` : ''}
                ${p.obs ? `<span class="item__obs">${esc(p.obs)}</span>` : ''}</span>
              </li>`).join('')}
          </ol>
        </div>`).join('')}
    </div>`;
}
```

- [ ] **Passo 2: CSS**

```css
.camisetas__cabeca { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: baseline; }
.camisetas__titulo { font-size: clamp(1.75rem, 1.2rem + 2.5vw, 2.75rem); color: var(--azul-texto); max-width: 18ch; }
.camisetas__selo { background: var(--papel); font-weight: 700; padding: 4px 10px; border-radius: var(--raio); }
.camisetas__trechos { display: grid; gap: 16px; margin-top: 16px; }
@media (min-width: 768px) { .camisetas__trechos { grid-template-columns: 1fr 1fr; align-items: start; } }
.tiquete { background: var(--papel); padding: 18px 18px 30px;
  /* borda de baixo em zigue-zague */
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 10px), 95% 100%, 90% calc(100% - 10px), 85% 100%, 80% calc(100% - 10px), 75% 100%, 70% calc(100% - 10px), 65% 100%, 60% calc(100% - 10px), 55% 100%, 50% calc(100% - 10px), 45% 100%, 40% calc(100% - 10px), 35% 100%, 30% calc(100% - 10px), 25% 100%, 20% calc(100% - 10px), 15% 100%, 10% calc(100% - 10px), 5% 100%, 0 calc(100% - 10px)); }
.tiquete__titulo { display: flex; gap: 8px; align-items: center; font-size: 1.5rem; }
.tiquete__passos { list-style: decimal; padding-left: 1.4em; margin-top: 12px; display: grid; gap: 12px; }
.passo { padding-left: 4px; }
.passo::marker { font-weight: 700; }
.passo > span:first-child { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 8px; vertical-align: -1px; }
.passo__cor--escudeiros { background: var(--azul); }
.passo__cor--especial { background: var(--amarelo); }
.passo__cor--campo { background: var(--campo); }
.passo__cor--nenhuma { background: transparent; box-shadow: inset 0 0 0 2px var(--tinta-2); }
```

- [ ] **Passo 3:** shots 390 (empilhado) e 1440 (lado a lado); a cor de cada passo bate (Escudeiros azul, especial amarelo, campo cáqui). **Mostrar ao usuário.** Commit `feat: plano de camisetas`.

---

### Tarefa 12: Ações, confirmação na página e rodapé

**Arquivos:** criar `src/ui/acoes.ts`; modificar `index.html`, `componentes.css`.

- [ ] **Passo 1: marcação (após `</main>`)**

```html
<section class="acoes" aria-label="Compartilhar e recomeçar">
  <a class="botao botao--principal" data-whatsapp href="#" target="_blank" rel="noopener">Compartilhar no WhatsApp</a>
  <button type="button" class="botao" data-copiar>Copiar link</button>
  <button type="button" class="botao botao--leve" data-desmarcar>Desmarcar tudo</button>
  <p class="acoes__retorno" role="status" aria-live="polite"></p>
</section>

<dialog class="confirmar" id="confirmar" aria-labelledby="t-confirmar">
  <p id="t-confirmar" class="confirmar__texto">Desmarcar todos os itens desta aba?</p>
  <div class="confirmar__botoes">
    <button type="button" class="botao botao--perigo" data-confirmar>Desmarcar</button>
    <button type="button" class="botao" data-cancelar>Cancelar</button>
  </div>
</dialog>

<footer class="rodape">
  <p class="rodape__nome">Escudeiros de Cristo · Campori Barretos</p>
  <p>Dúvidas? Fale com a diretoria do clube.</p>
</footer>
```

- [ ] **Passo 2: acoes.ts**

```ts
// src/ui/acoes.ts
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
```

- [ ] **Passo 3: CSS**

```css
.botao { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 18px; border: 0; border-radius: var(--raio); background: var(--papel); color: var(--tinta); font-weight: 700; text-decoration: none; cursor: pointer; transition: transform var(--rapido) var(--ease-out); }
.botao:active { transform: scale(0.97); }
.botao--principal { background: var(--amarelo); color: #17233a; }
.botao--leve { background: transparent; color: var(--sobre-azul); box-shadow: inset 0 0 0 2px currentColor; }
.botao--perigo { background: var(--vermelho); color: #fff; }
.acoes { background: var(--azul-campo); padding: 32px var(--gutter); display: flex; flex-wrap: wrap; gap: 12px; }
.acoes__retorno { width: 100%; color: var(--sobre-azul); font-weight: 700; min-height: 1.5em; }
.confirmar { border: 0; border-radius: var(--raio); padding: 24px; background: var(--papel); color: var(--tinta); max-width: min(92vw, 420px); box-shadow: 0 20px 60px rgb(0 0 0 / 0.3); }
.confirmar::backdrop { background: rgb(23 35 58 / 0.6); }
.confirmar__texto { font-weight: 700; font-size: 1.25rem; }
.confirmar__botoes { display: flex; gap: 12px; margin-top: 20px; flex-wrap: wrap; }
.rodape { background: var(--papel); padding: 28px var(--gutter) 40px; }
.rodape__nome { font-family: var(--f-titulo); font-stretch: 125%; font-size: 1.25rem; color: var(--azul-texto); }
```

- [ ] **Passo 4: verificar** (contraste: `--sobre-azul` branco sobre `#3B5B8A` ≈ 6,9:1; `#D6453D` com branco ≈ 4,5:1, conferir com a ferramenta de contraste e escurecer para `#C93B33` se ficar abaixo). Copiar mostra "Link copiado"; o link do WhatsApp contém a aba atual; Desmarcar abre a confirmação na página, Esc e Cancelar fecham, o foco volta ao botão. Commit `feat: ações, confirmação e rodapé`.

---

### Tarefa 13: Impressão

**Arquivos:** criar `src/styles/print.css`.

- [ ] **Passo 1: implementar**

```css
/* src/styles/print.css */
@media print {
  :root { --papel: #fff; --fundo: #fff; --tinta: #000; --tinta-2: #333; --azul-texto: #000; --azul-campo: #fff; --sobre-azul: #000; }
  body { background: #fff; font-size: 11pt; }
  .painel, .acoes, .confirmar, .conclusao, .item__nao, .folha__pronta, .etiqueta__furo { display: none !important; }
  .topo { padding: 0; }
  .etiqueta { clip-path: none; padding: 0; }
  .etiqueta__canhoto { background: none; margin: 8pt 0 0; padding: 0; }
  .dias__fase--mochila i { background: #fff; box-shadow: inset 0 0 0 1.5pt #000; }
  .dias__fase--mala i { background: #000; }
  .conteudo { display: block; padding: 0; }
  .folha { border-top: 3pt solid #000; padding: 8pt 0; break-inside: auto; }
  .folha__titulo { font-size: 24pt; }
  .item { break-inside: avoid; }
  .item__linha { min-height: 0; padding: 3pt 0; grid-template-columns: 2.5rem 1fr 16pt; }
  .item__qtd { font-size: 14pt; color: #000; }
  /* quadradinho vazio para marcar à caneta, ignora o estado salvo */
  .item__caixa { width: 14pt; height: 14pt; background: #fff !important; box-shadow: inset 0 0 0 1.5pt #000; }
  .item__caixa svg { display: none; }
  .item__texto { opacity: 1 !important; }
  .grupo__cabeca { background: none; padding: 6pt 0 0; }
  .unidade, .tiquete { background: #fff; box-shadow: inset 0 0 0 1pt #000; clip-path: none; }
  .passo__cor--escudeiros, .passo__cor--especial, .passo__cor--campo { box-shadow: inset 0 0 0 1.5pt #000; background: #fff; }
}
```

- [ ] **Passo 2: verificar** com `page.pdf()` ou a pré-visualização do Chrome: preto e branco, sem barra e sem ações, quadradinhos vazios. Commit `feat: estilo de impressão`.

---

### Tarefa 14: Tela de conclusão (diálogo + fallback SVG)

**Arquivos:** modificar `index.html`; criar `src/celebration/conclusao.ts`; CSS.

- [ ] **Passo 1: marcação (antes de `</body>`)**

```html
<dialog class="conclusao" id="conclusao" role="dialog" aria-modal="true" aria-labelledby="t-conclusao">
  <div class="conclusao__palco">
    <svg class="conclusao__fallback" viewBox="0 0 240 170" role="img" aria-label="Mala fechada com cintas amarelas" hidden>
      <ellipse cx="120" cy="158" rx="92" ry="9" fill="#17233a" opacity="0.15"/>
      <path d="M96 40V28a6 6 0 0 1 6-6h36a6 6 0 0 1 6 6v12" fill="none" stroke="#17233a" stroke-width="7" stroke-linecap="round"/>
      <rect x="24" y="40" width="192" height="112" rx="12" fill="#3b5b8a"/>
      <rect x="24" y="84" width="192" height="6" fill="#2e4a73"/>
      <rect x="66" y="40" width="18" height="112" fill="#f2b33d"/>
      <rect x="156" y="40" width="18" height="112" fill="#f2b33d"/>
      <rect x="62" y="78" width="26" height="18" rx="3" fill="#17233a"/>
      <rect x="152" y="78" width="26" height="18" rx="3" fill="#17233a"/>
      <path d="M24 56v-4a12 12 0 0 1 12-12h4M216 56v-4a12 12 0 0 0-12-12h-4M24 136v4a12 12 0 0 0 12 12h4M216 136v4a12 12 0 0 1-12 12h-4" fill="none" stroke="#17233a" stroke-width="6"/>
    </svg>
  </div>
  <h2 id="t-conclusao" class="conclusao__titulo"><span class="conclusao__check"><svg class="ico"><use href="#i-check"/></svg></span>Checklist completo</h2>
  <p class="conclusao__texto">Mochila e mala prontas para o Campori.</p>
  <button type="button" class="botao botao--principal conclusao__voltar">Voltar para a lista</button>
</dialog>
```

- [ ] **Passo 2: conclusao.ts**

```ts
// src/celebration/conclusao.ts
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

  const usarFallback = () => { if (!fechado) fallback.removeAttribute('hidden'); };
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
  voltar.addEventListener('click', fechar, { once: true });
  dlg.addEventListener('close', () => {
    fechado = true;
    voltar.removeEventListener('click', fechar);
    cena?.destruir();
    cena = null;
    fallback.setAttribute('hidden', '');
    (origem?.isConnected ? origem : document.querySelector<HTMLElement>('.barra__ver'))?.focus();
  }, { once: true });
}
```

(`Esc` fecha o `<dialog>` nativamente e dispara `close`.)

- [ ] **Passo 3: CSS**

```css
.conclusao { border: 0; border-radius: var(--raio); background: var(--papel); color: var(--tinta); width: min(94vw, 560px); padding: 20px 20px 24px; box-shadow: 0 24px 80px rgb(0 0 0 / 0.35); }
.conclusao::backdrop { background: rgb(23 35 58 / 0.7); }
.conclusao__palco { height: clamp(220px, 50vw, 320px); display: grid; place-items: center; }
.conclusao__palco canvas { width: 100% !important; height: 100% !important; }
.conclusao__fallback { width: 70%; }
.conclusao__titulo { display: flex; gap: 12px; align-items: center; font-size: clamp(1.75rem, 1.3rem + 2vw, 2.5rem); color: var(--azul-texto); }
.conclusao__check { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--amarelo); color: #17233a; flex: none; }
.conclusao__texto { margin-top: 8px; }
.conclusao__voltar { margin-top: 20px; width: 100%; }
```

- [ ] **Passo 4:** criar `mala3d.ts` (Tarefa 15) antes do build. Commit junto com a 15.

---

### Tarefa 15: A mala 3D fechando

Skills: **threejs-geometry / threejs-lighting / threejs-materials** (cena modelada em código), **gsap-timeline** (sequência de 1,6 s).

**Arquivos:** criar `src/celebration/mala3d.ts`.

- [ ] **Passo 1: implementar**

```ts
// src/celebration/mala3d.ts: chunk carregado só em 100%
import {
  CanvasTexture, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, BoxGeometry, Scene, SRGBColorSpace, TorusGeometry, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { gsap } from 'gsap';

export interface Cena {
  tocar(): Promise<void>;
  destruir(): void;
}

function sombraDeContato(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(23,35,58,0.35)');
  r.addColorStop(1, 'rgba(23,35,58,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

export function criarCena(host: HTMLElement, opts: { celular: boolean }): Cena {
  const w = host.clientWidth || 320;
  const h = host.clientHeight || 240;
  const renderer = new WebGLRenderer({ alpha: true, antialias: !opts.celular, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.celular ? 1.5 : 2));
  renderer.setSize(w, h);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.domElement.style.opacity = '0';
  host.appendChild(renderer.domElement);

  const cena = new Scene();
  const camera = new PerspectiveCamera(32, w / h, 0.1, 50);
  camera.position.set(0, 2.4, 5);
  camera.lookAt(0, 0.4, 0);
  cena.add(new HemisphereLight(0xffffff, 0x8a96a8, 1.7));
  const sol = new DirectionalLight(0xffffff, 1.5);
  sol.position.set(2.5, 4, 3);
  cena.add(sol);

  const seg = opts.celular ? 2 : 4;
  const azul = new MeshStandardMaterial({ color: 0x3b5b8a, roughness: 0.55 });
  const amarelo = new MeshStandardMaterial({ color: 0xf2b33d, roughness: 0.45 });
  const escuro = new MeshStandardMaterial({ color: 0x17233a, roughness: 0.6 });
  const tecidos = [0xa9c1e3, 0xf2b33d, 0xf4f6f9].map((c) => new MeshStandardMaterial({ color: c, roughness: 0.9 }));

  const L = 1.8, A = 0.34, P = 1.2; // largura, altura de cada metade, profundidade
  const mala = new Group();
  cena.add(mala);

  // base
  const base = new Mesh(new RoundedBoxGeometry(L, A, P, seg, 0.06), azul);
  base.position.y = A / 2;
  mala.add(base);

  // roupas dobradas
  [-0.55, 0, 0.55].forEach((x, n) => {
    const roupa = new Mesh(new RoundedBoxGeometry(0.5, 0.08 + n * 0.02, 0.85, seg, 0.03), tecidos[n]);
    roupa.position.set(x, A + 0.04 + n * 0.01, 0);
    mala.add(roupa);
  });

  // cantoneiras da base
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const c = new Mesh(new BoxGeometry(0.13, 0.13, 0.13), escuro);
    c.position.set(sx * (L / 2 - 0.05), 0.05, sz * (P / 2 - 0.05));
    mala.add(c);
  }

  // alça de mão na frente
  const alca = new Mesh(new TorusGeometry(0.16, 0.035, 8, opts.celular ? 12 : 20, Math.PI), escuro);
  alca.rotation.x = Math.PI / 2;
  alca.position.set(0, A / 2, P / 2);
  mala.add(alca);

  // tampa com dobradiça na aresta de trás
  const dobradica = new Group();
  dobradica.position.set(0, A, -P / 2);
  mala.add(dobradica);
  const tampa = new Mesh(new RoundedBoxGeometry(L, A, P, seg, 0.06), azul);
  tampa.position.set(0, A / 2, P / 2);
  dobradica.add(tampa);
  for (const sx of [-1, 1]) {
    const cintaTopo = new Mesh(new BoxGeometry(0.14, 0.012, P + 0.012), amarelo);
    cintaTopo.position.set(sx * 0.45, A / 2 + 0.006, 0);
    const cintaFrente = new Mesh(new BoxGeometry(0.14, A, 0.012), amarelo);
    cintaFrente.position.set(sx * 0.45, 0, P / 2 + 0.006);
    tampa.add(cintaTopo, cintaFrente);
    for (const sz of [-1, 1]) {
      const c = new Mesh(new BoxGeometry(0.13, 0.13, 0.13), escuro);
      c.position.set(sx * (L / 2 - 0.05), A / 2 - 0.05, sz * (P / 2 - 0.05));
      tampa.add(c);
    }
  }

  // travas (presas na base, sobem para encontrar as cintas)
  const travaY = A - 0.05;
  const travas = [-1, 1].map((sx) => {
    const t = new Mesh(new BoxGeometry(0.2, 0.12, 0.03), amarelo);
    t.position.set(sx * 0.45, travaY - 0.07, P / 2 + 0.015);
    mala.add(t);
    return t;
  });

  // sombra de contato
  const texturaSombra = sombraDeContato();
  const chao = new Mesh(new PlaneGeometry(2.8, 2.1), new MeshBasicMaterial({ map: texturaSombra, transparent: true, depthWrite: false }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = 0.001;
  cena.add(chao);

  // pose inicial: aberta
  dobradica.rotation.x = -1.9;
  mala.rotation.y = -0.2;

  const render = () => renderer.render(cena, camera);
  let tl: gsap.core.Timeline | null = null;

  return {
    tocar() {
      return new Promise<void>((resolve) => {
        tl = gsap.timeline({ onUpdate: render, onComplete: () => { render(); resolve(); } });
        tl.to(renderer.domElement, { opacity: 1, duration: 0.35, ease: 'power2.out' }, 0)
          .from(mala.position, { y: -0.25, duration: 0.35, ease: 'power2.out' }, 0)
          .to(dobradica.rotation, { x: 0, duration: 0.5, ease: 'power2.in' }, 0.35)
          .to(mala.scale, { x: 1.01, y: 0.96, z: 1.01, duration: 0.1, ease: 'power1.out' }, 0.85)
          .to(mala.scale, { x: 1, y: 1, z: 1, duration: 0.15, ease: 'power2.out' }, 0.95)
          .to(travas.map((t) => t.position), { y: travaY, duration: 0.2, ease: 'power2.out' }, 1.1)
          .to(mala.rotation, { y: -0.2 + 0.436, duration: 0.5, ease: 'power1.inOut' }, 1.1);
        render();
      });
    },
    destruir() {
      tl?.kill();
      tl = null;
      cena.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
        }
      });
      texturaSombra.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
```

- [ ] **Passo 2: verificar**

`npm run build` → no relatório do Vite, `three` e `gsap` aparecem num chunk separado (`mala3d-*.js`) e **não** no `index-*.js`. O JS inicial deve ficar < 20 KB gzip.

Com dev rodando: marcar tudo numa aba → o diálogo abre, o texto aparece já, a mala sobe, a tampa fecha, assenta, as travas sobem e ela gira ~25°. Screenshots em 0, 400, 900, 1200 e 1700 ms (`page.waitForTimeout`). `Esc` fecha; o foco volta. Recarregar → não dispara sozinha; aparece "Ver a mala fechando". **Mostrar a sequência ao usuário.**

- [ ] **Passo 3:** commit `feat: conclusão com mala 3D e fallback SVG`

---

### Tarefa 16: Meta, favicon e Open Graph

**Arquivos:** modificar `index.html` (`<head>`); criar `public/favicon.svg`, `scripts/og.mjs`, `public/og.png`.

- [ ] **Passo 1: head**

```html
<meta name="description" content="Checklist da mochila e da mala dos Escudeiros de Cristo para o Campori em Barretos. Marque o que já guardou." />
<meta name="theme-color" content="#3b5b8a" />
<link rel="icon" href="./favicon.svg" type="image/svg+xml" />
<link rel="preload" href="/fonts/archivo-125-800.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="/fonts/atkinson-next-400.woff2" as="font" type="font/woff2" crossorigin />
<meta property="og:type" content="website" />
<meta property="og:title" content="Checklist da viagem · Campori Barretos" />
<meta property="og:description" content="Mochila para o ônibus, mala para o Campori. Marque o que já está guardado." />
<meta property="og:image" content="URL_PUBLICADA/og.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
```

`URL_PUBLICADA` é trocada na Tarefa 19, quando o endereço do Pages existir (o WhatsApp exige URL absoluta).

- [ ] **Passo 2: favicon.svg**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M12 9V6.5A1.5 1.5 0 0 1 13.5 5h5A1.5 1.5 0 0 1 20 6.5V9" fill="none" stroke="#3b5b8a" stroke-width="2.5"/><rect x="3" y="9" width="26" height="19" rx="3" fill="#3b5b8a"/><rect x="9" y="9" width="3.5" height="19" fill="#f2b33d"/><rect x="19.5" y="9" width="3.5" height="19" fill="#f2b33d"/></svg>
```

- [ ] **Passo 3: og.mjs** (gera a imagem a partir de HTML com as fontes locais)

```js
// scripts/og.mjs
import { chromium } from 'playwright-core';
import { readFile, writeFile } from 'node:fs/promises';

const fonte = (await readFile('public/fonts/archivo-125-800.woff2')).toString('base64');
const html = `<html><head><style>
@font-face{font-family:A;src:url(data:font/woff2;base64,${fonte});font-stretch:125%;font-weight:800}
body{margin:0;width:1200px;height:630px;background:#3b5b8a;display:flex;align-items:center;padding:0 80px;box-sizing:border-box}
.e{background:#fff;padding:56px 64px;clip-path:polygon(40px 0,calc(100% - 40px) 0,100% 40px,100% 100%,0 100%,0 40px)}
h1{font:800 96px/0.92 A;font-stretch:125%;color:#3b5b8a;margin:0;letter-spacing:-0.02em}
p{font:700 32px system-ui;color:#17233a;margin:0 0 20px}
.d{display:grid;grid-template-columns:repeat(12,40px);gap:8px;margin-top:36px}.d i{height:40px;border-radius:5px;background:#f2b33d}.d i.m{background:#3b5b8a}
</style></head><body><div class="e"><p>Escudeiros de Cristo · Campori Barretos</p><h1>Checklist<br>da viagem</h1>
<div class="d">${Array.from({ length: 12 }, (_, i) => `<i class="${i >= 3 && i < 9 ? 'm' : ''}"></i>`).join('')}</div></div></body></html>`;
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await writeFile('public/og.png', await page.screenshot({ type: 'png' }));
await browser.close();
console.log('public/og.png gerado');
```

Run: `node scripts/og.mjs` → abrir `public/og.png` e conferir. Commit `feat: meta, favicon e imagem de compartilhamento`.

---

### Tarefa 17: Revisão de identidade (impeccable) e polimento (emil-design-eng)

- [ ] **Passo 1:** rodar a skill **impeccable** (modo crítica/auditoria) sobre os screenshots completos: coerência da direção "etiqueta", hierarquia, contraste AA claro/escuro, estados vazios/completos. Listar problemas e corrigir os 3 principais.
- [ ] **Passo 2:** rodar **emil-design-eng** sobre as microinterações: marcar item, trocar aba, barra, botões, selo "Pronta", diálogos. Conferir durações de 150 a 400 ms, sem ease-in em elementos que aparecem, e `:active` em todos os botões.
- [ ] **Passo 3:** `node "<skill design-taste-frontend>/scripts/lint.mjs" src index.html` e corrigir o que valer para este briefing. Registrar em `DECISOES.md` as regras que não foram seguidas, com o motivo.
- [ ] **Passo 4:** commit `style: revisão impeccable e polimento de microinterações`

---

### Tarefa 18: Validação ponta a ponta e Lighthouse

**Arquivos:** criar `scripts/validar.mjs`.

- [ ] **Passo 1: implementar**

```js
// scripts/validar.mjs: node scripts/validar.mjs [url]  (usar contra `npm run preview`)
import { chromium } from 'playwright-core';

const url = process.argv[2] ?? 'http://localhost:4173/';
const browser = await chromium.launch({ channel: 'chrome' });
let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'FALHA'} ${msg}`); if (!cond) falhas++; };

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
const marcarN = async (page, n) => {
  const caixas = page.locator('.item__check:not(:checked)');
  for (let i = 0; i < n; i++) await caixas.first().check({ force: true });
};

// 1. Contagens e aba pela URL
{
  const { ctx, page, erros } = await nova();
  await page.goto(url + '#meninas');
  ok(await page.locator('.aba[data-aba="meninas"]').getAttribute('aria-pressed') === 'true', '#meninas abre na aba certa');
  ok(await page.locator('.item').count() === 38, 'meninas tem 38 itens');
  ok(await page.getByText('Calcinhas', { exact: true }).count() === 2, 'calcinhas na mochila e na mala');
  ok(await page.getByText('Maiô').count() === 1, 'maiô na volta');
  await page.locator('.aba[data-aba="meninos"]').click();
  await page.waitForTimeout(250);
  ok(await page.locator('.item').count() === 35, 'meninos tem 35 itens');
  ok(page.url().endsWith('#meninos'), 'URL muda para #meninos');
  ok(await page.getByText('Itens da unidade').count() === 1 && await page.locator('.unidade input').count() === 0, 'unidade sem checkbox');

  // 2. Faixas de cor (35 itens: 9→25% vermelho, 10→28% amarelo, 26→74% amarelo, 27→77% azul, 34→97% azul)
  await marcarN(page, 9); ok(await faixa(page) === 'vermelho', '25% vermelho');
  await marcarN(page, 1); ok(await faixa(page) === 'amarelo', '28% amarelo');
  await marcarN(page, 16); ok(await faixa(page) === 'amarelo', '74% amarelo');
  await marcarN(page, 1); ok(await faixa(page) === 'azul', '77% azul');

  // 3. Persistência e independência das abas
  await page.reload();
  ok(await page.locator('.item__check:checked').count() === 27, 'recarregar mantém 27 marcados');
  await page.locator('.aba[data-aba="meninas"]').click();
  await page.waitForTimeout(250);
  ok(await page.locator('.item__check:checked').count() === 0, 'meninas tem progresso próprio');
  await page.locator('.aba[data-aba="meninos"]').click();
  await page.waitForTimeout(250);

  // 4. Não preciso + 100% + conclusão
  await page.locator('.item__nao').click();
  ok(await page.locator('.item[data-id="mochila-remedios"]').getAttribute('data-marca') === 'nao-preciso', '"Não preciso" marca remédios');
  await marcarN(page, await page.locator('.item__check:not(:checked)').count() - 1);
  ok(await faixa(page) === 'azul', '97% azul');
  await marcarN(page, 1);
  ok(await faixa(page) === 'completo', '100% completo');
  ok(await page.locator('#conclusao').evaluate((d) => d.open), 'conclusão abre em 100%');
  await page.waitForTimeout(1800);
  ok(await page.locator('.conclusao__palco canvas').count() === 1, 'canvas 3D montado');
  await page.keyboard.press('Escape');
  ok(!(await page.locator('#conclusao').evaluate((d) => d.open)), 'Esc fecha');
  ok(await page.locator('.conclusao__palco canvas').count() === 0, 'canvas liberado ao fechar');
  await page.reload();
  await page.waitForTimeout(500);
  ok(!(await page.locator('#conclusao').evaluate((d) => d.open)), 'recarregar em 100% não dispara');
  ok(await page.locator('.barra__ver').isVisible(), 'botão "Ver a mala fechando" visível');

  // 5. Desmarcar tudo com confirmação na página
  await page.locator('[data-desmarcar]').click();
  ok(await page.locator('#confirmar').evaluate((d) => d.open), 'confirmação abre na página');
  await page.locator('[data-confirmar]').click();
  ok(await page.locator('.item__check:checked').count() === 0, 'desmarcar zera a aba');

  // 6. WhatsApp
  const wa = await page.locator('[data-whatsapp]').getAttribute('href');
  ok(wa.startsWith('https://wa.me/?text=') && decodeURIComponent(wa).includes('#meninos'), 'link do WhatsApp com a aba');
  ok(erros.length === 0, `sem erros no console/rede ${erros.join(' | ')}`);
  await ctx.close();
}

// 7. Reduced motion → SVG estático
{
  const { ctx, page } = await nova({ reducedMotion: 'reduce' });
  await page.goto(url + '#meninos');
  await marcarN(page, 35);
  await page.waitForTimeout(400);
  ok(await page.locator('.conclusao__fallback').isVisible(), 'reduced motion mostra SVG');
  ok(await page.locator('.conclusao__palco canvas').count() === 0, 'reduced motion sem canvas');
  await ctx.close();
}

// 8. Chunk 3D bloqueado → SVG estático
{
  const { ctx, page } = await nova();
  await page.route(/mala3d.*\.js$/, (r) => r.abort());
  await page.goto(url + '#meninos');
  await marcarN(page, 35);
  await page.waitForTimeout(800);
  ok(await page.locator('.conclusao__fallback').isVisible(), 'chunk bloqueado mostra SVG');
  await ctx.close();
}

// 9. Teclado: Tab chega nas abas, no primeiro item, e Espaço marca
{
  const { ctx, page } = await nova();
  await page.goto(url + '#meninos');
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.activeElement?.classList.contains('item__check')), 'Tab chega ao primeiro item');
  await page.keyboard.press('Space');
  ok(await page.locator('.item__check:checked').count() === 1, 'Espaço marca');
  await ctx.close();
}

await browser.close();
console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo');
process.exit(falhas ? 1 : 0);
```

> A sequência de Tabs do passo 9 depende da ordem final (abas → primeiro item). Ajustar o número de Tabs se a ordem mudar.

- [ ] **Passo 2:** `npm run build && npm run preview` (porta 4173) e, em outro terminal, `npm run validar` → `Tudo certo`.
- [ ] **Passo 3: screenshots finais** `node scripts/shots.mjs http://localhost:4173/` → 16 PNGs, todas "ok". Conferir item por item contra o `PROMPT.md` + `DECISOES.md`.
- [ ] **Passo 4: impressão** gerar PDF com `page.pdf({ path: '.shots/impressao.pdf' })` e conferir.
- [ ] **Passo 5: Lighthouse no celular**

Run: `npx -y lighthouse http://localhost:4173/ --only-categories=performance,accessibility,best-practices --output=json --output-path=.lighthouse/mobile.json --chrome-flags="--headless=new" --quiet`
Depois: `node -e "const r=require('./.lighthouse/mobile.json');for(const c of Object.values(r.categories))console.log(c.title, Math.round(c.score*100))"`
Expected: as três ≥ 90. Se não, corrigir (o primeiro suspeito é o tamanho das fontes ou o layout shift das abas) e rodar de novo.
- [ ] **Passo 6:** commit `test: validação ponta a ponta`

---

### Tarefa 19: README e publicação no GitHub Pages

**Arquivos:** criar `README.md`, `.github/workflows/pages.yml`; atualizar `DECISOES.md`.

- [ ] **Passo 1: workflow**

```yaml
# .github/workflows/pages.yml
name: Publicar no GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: { name: github-pages, url: '${{ steps.deploy.outputs.page_url }}' }
    steps:
      - id: deploy
        uses: actions/deploy-pages@v4
```

(Conferir versões atuais das actions na hora de executar.)

- [ ] **Passo 2: README.md** (curto, para a diretoria)

````markdown
# Checklist da viagem · Escudeiros de Cristo

Site: URL_PUBLICADA (meninos: `#meninos`, meninas: `#meninas`)

## Como trocar um item

1. Abra `src/data/checklist.ts` no GitHub (botão de lápis para editar).
2. Cada linha é um item: `qtd` (quantidade), `texto`, `obs` (observação), `genero` (`todos`, `meninos` ou `meninas`) e `secao` (`mochila`, `volta`, `roupas`, `higiene`, `acampamento`).
3. Para **mudar** um item, altere `qtd`, `texto` ou `obs`. **Não mude o `id`**: é ele que guarda o que cada pessoa já marcou.
4. Para **acrescentar**, copie uma linha e dê um `id` novo (ex.: `mala-repelente`). Ele aparece desmarcado para todo mundo.
5. Para **tirar**, apague a linha.
6. Itens da unidade ficam em `itensUnidade`, no mesmo arquivo. O plano de camisetas fica em `src/data/camisetas.ts`.
7. Clique em **Commit changes**. Em uns 2 minutos o site publica sozinho (aba **Actions** mostra o andamento).

## Rodar no computador

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm test         # confere as listas
npm run build    # gera a pasta dist
```
````

- [ ] **Passo 3: publicar** (ação externa: **confirmar com o usuário antes**: nome do repositório, conta e se pode ser público)

```bash
gh repo create <nome> --public --source . --push
gh api -X POST repos/{owner}/<nome>/pages -f build_type=workflow
gh run watch
```

Trocar `URL_PUBLICADA` em `index.html` e `README.md` pela URL real, commit e push. Conferir a prévia do link no WhatsApp (ou num validador de Open Graph).

- [ ] **Passo 4: DECISOES.md** — completar com as fontes que foram efetivamente baixadas, as skills que não acrescentaram nada e as notas do Lighthouse.

- [ ] **Passo 5: entrega ao usuário** — link publicado, screenshots das duas abas, sequência da mala fechando, notas do Lighthouse.

---

## Autorrevisão do plano contra o prompt

| Requisito do prompt | Onde |
|---|---|
| Duas listas, quantidades, diferenças meninos/meninas | T1 (testes de conteúdo) |
| 5 cuecas e 5 calcinhas; unidade informativa; data uma vez | T1, T10, T8 |
| localStorage por aba, `try/catch`, ids removidos/adicionados | T3 |
| Barra: faixas, `role=progressbar`, 300 ms, contadores por lista | T4, T9, T10 |
| Aba salva e na URL | T5, T10 (`main.ts`) |
| "Não preciso" | T3, T10 |
| Camisetas como sequência numerada com cores | T2, T11 |
| WhatsApp, copiar link, desmarcar com confirmação na página | T12 |
| Impressão P&B com quadradinhos | T13 |
| Mala 3D lazy, DPR, fallback, liberar recursos, sem auto-disparo | T14, T15, T18 |
| Diálogo acessível, foco | T12, T14 |
| Mobile-first, 360–1440, sem scroll horizontal, dark mode | T6–T12, T7 |
| `lang`, um `h1`, `title`, description, favicon, OG | T0, T8, T16 |
| Fontes locais com preload, sem CDN | T6, T16 |
| Lighthouse ≥ 90 | T18 |
| README, DECISOES, publicação grátis | T19 |

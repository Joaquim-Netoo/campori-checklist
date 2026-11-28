// ─────────────────────────────────────────────────────────────
// LISTAS DA VIAGEM. A diretoria edita só este arquivo.
// • id: nunca mude o id de um item existente (é ele que guarda a marcação).
// • qtd: número, ou null quando não há quantidade.
// • genero: 'todos', 'meninos' ou 'meninas'.
// • secao: 'mochila' | 'onibus' | 'volta' | 'roupas' | 'higiene' | 'pessoais' | 'acampamento'.
// • opcional: true mostra o botão "Não preciso".
// • destaque: escreva **assim** no texto para a palavra sair em negrito.
// ─────────────────────────────────────────────────────────────

export type Aba = 'meninos' | 'meninas';
export type Genero = 'todos' | Aba;
export type Secao = 'mochila' | 'onibus' | 'volta' | 'roupas' | 'higiene' | 'pessoais' | 'acampamento';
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
  { id: 'mochila-lenco-umedecido', qtd: 1, texto: '**Pacote** de lenço umedecido com álcool 70', obs: 'Um pacote só: não precisa levar álcool à parte', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-toalha', qtd: 1, texto: 'Toalha', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-chinelo', qtd: 1, texto: 'Chinelo', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-garrafa', qtd: 1, texto: 'Garrafa de água', obs: 'Não pode ser de ferro', genero: 'todos', secao: 'mochila' },
  { id: 'mochila-remedios', qtd: null, texto: 'Remédios de uso contínuo', obs: 'Se usar, leve com a receita e avise a diretoria', genero: 'todos', secao: 'mochila', opcional: true },

  // PARA O ÔNIBUS: vai com a pessoa, fora da mochila
  { id: 'onibus-coberta', qtd: 1, texto: 'Coberta', genero: 'todos', secao: 'onibus' },
  { id: 'onibus-travesseiro', qtd: 1, texto: 'Travesseiro', genero: 'todos', secao: 'onibus' },

  // PARA A VOLTA (passeio): vai na mala na ida, passa para a mochila antes da volta
  { id: 'volta-calcao', qtd: 1, texto: 'Calção de banho', genero: 'meninos', secao: 'volta' },
  { id: 'volta-maio', qtd: 1, texto: 'Maiô', genero: 'meninas', secao: 'volta' },
  { id: 'volta-bermuda', qtd: 1, texto: 'Bermuda para usar com o maiô', obs: 'Para a hora da piscina', genero: 'meninas', secao: 'volta' },
  { id: 'volta-camiseta-uv', qtd: 1, texto: 'Camiseta com proteção UV', genero: 'todos', secao: 'volta' },
  { id: 'volta-protetor-solar', qtd: 1, texto: 'Protetor solar', genero: 'todos', secao: 'volta' },

  // MALA · ROUPAS
  { id: 'roupas-camisetas', qtd: 5, texto: 'Camisetas dos Escudeiros de Cristo', obs: 'No mínimo', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-calcas', qtd: 5, texto: 'Calças', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-shorts', qtd: 5, texto: 'Shorts', obs: 'Use a modéstia cristã na escolha', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-pijamas', qtd: 2, texto: 'Pijamas', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-gala', qtd: 1, texto: 'Uniforme de gala completo com lenço', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-cuecas', qtd: 20, texto: 'Cuecas', genero: 'meninos', secao: 'roupas' },
  { id: 'roupas-calcinhas', qtd: 20, texto: 'Calcinhas', genero: 'meninas', secao: 'roupas' },
  { id: 'roupas-meias', qtd: 10, texto: 'Pares de meia', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-tenis', qtd: 1, texto: 'Tênis extra', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-sapato', qtd: 1, texto: 'Sapato', genero: 'meninos', secao: 'roupas' },
  { id: 'roupas-sapatilha', qtd: 1, texto: 'Sapato ou sapatilha', obs: 'Não esquecer a meia branca', genero: 'meninas', secao: 'roupas' },
  { id: 'roupas-toalha', qtd: 1, texto: 'Toalha', genero: 'todos', secao: 'roupas' },
  { id: 'roupas-capa-chuva', qtd: 1, texto: 'Capa de chuva', genero: 'todos', secao: 'roupas' },

  // MALA · HIGIENE
  { id: 'higiene-shampoo', qtd: 1, texto: 'Shampoo', obs: 'Embalado', genero: 'todos', secao: 'higiene' },
  { id: 'higiene-condicionador', qtd: 1, texto: 'Condicionador', obs: 'Embalado', genero: 'todos', secao: 'higiene' },
  { id: 'higiene-sabonete-liquido', qtd: 1, texto: 'Sabonete líquido', obs: 'Embalado', genero: 'todos', secao: 'higiene' },
  { id: 'higiene-saboneteira', qtd: 1, texto: 'Sabonete em saboneteira', obs: 'Para lavar roupa, se precisar', genero: 'todos', secao: 'higiene' },
  { id: 'higiene-creme-dental', qtd: 1, texto: 'Creme dental', genero: 'todos', secao: 'higiene' },
  { id: 'higiene-escova', qtd: 1, texto: 'Escova de dente', genero: 'todos', secao: 'higiene' },
  { id: 'pessoais-desodorante', qtd: 1, texto: 'Desodorante', genero: 'todos', secao: 'higiene' },
  { id: 'higiene-perfume', qtd: 1, texto: 'Perfume', genero: 'todos', secao: 'higiene' },

  // MALA · ITENS PESSOAIS
  { id: 'pessoais-biblia', qtd: 1, texto: 'Bíblia', genero: 'todos', secao: 'pessoais' },
  { id: 'pessoais-licao', qtd: 1, texto: 'Lição da Escola Sabatina', genero: 'todos', secao: 'pessoais' },
  { id: 'pessoais-garrafa-ferro', qtd: 1, texto: 'Garrafa de ferro', obs: 'Vai na mala. No ônibus, só a garrafa que não é de ferro', genero: 'todos', secao: 'pessoais' },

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
  onibus: { titulo: 'Para o ônibus', aviso: 'Vai com você no ônibus, fora da mochila.' },
  volta: { titulo: 'Para a volta (passeio)', aviso: 'Vai na mala na ida. Passe para a mochila antes da volta.' },
  roupas: { titulo: 'Roupas' },
  higiene: { titulo: 'Higiene' },
  pessoais: { titulo: 'Itens pessoais' },
  acampamento: { titulo: 'Área de acampamento' },
};

/** Quais seções formam cada lista, na ordem em que aparecem. */
export const listas: Record<Lista, Secao[]> = {
  mochila: ['mochila', 'onibus', 'volta'],
  mala: ['roupas', 'higiene', 'pessoais', 'acampamento'],
};

export function itensDaAba(aba: Aba): Item[] {
  return itens.filter((i) => i.genero === 'todos' || i.genero === aba);
}

export function itensDaLista(lista: Lista, daAba: Item[]): Item[] {
  return daAba.filter((i) => listas[lista].includes(i.secao));
}

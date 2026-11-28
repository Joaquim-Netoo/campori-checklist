// Plano de camisetas do ônibus (sugestão da diretoria). Edite à vontade.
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

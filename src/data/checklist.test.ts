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
    expect(itensDaAba('meninos')).toHaveLength(34);
    expect(itensDaAba('meninas')).toHaveLength(37);
  });

  it('mochila dos meninos bate com a lista', () => {
    expect(textos('meninos', 'mochila')).toEqual([
      '3 Camisetas', '2 Calças', '1 Lenço do clube', '5 Cuecas',
      '1 Kit de higiene em frascos pequenos para 2 banhos', '1 Creme dental',
      '1 Escova de dente', '1 Papel higiênico', '1 **Pacote** de lenço umedecido com álcool 70',
      '1 Toalha', '1 Chinelo', '1 Garrafa de água', '- Remédios de uso contínuo',
    ]);
  });

  it('mochila das meninas troca cuecas e acrescenta 3 itens', () => {
    const m = textos('meninas', 'mochila');
    expect(m).toContain('5 Calcinhas');
    expect(m).not.toContain('5 Cuecas');
    expect(m).toEqual(expect.arrayContaining(['2 Tops', '1 Absorventes', '1 Protetor diário']));
    expect(m).toHaveLength(16);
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
    expect(itensDaLista('mochila', itensDaAba('meninos'))).toHaveLength(16);
    expect(itensDaLista('mala', itensDaAba('meninos'))).toHaveLength(18);
  });

  it('unidade é só informativa', () => {
    expect(itensUnidade).toEqual(['Balde retrátil', 'Varal para peças íntimas', 'Amaciante', 'Pomada', "Pasta d'água"]);
  });
});

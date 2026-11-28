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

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

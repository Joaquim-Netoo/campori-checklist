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

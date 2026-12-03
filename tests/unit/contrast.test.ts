import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../../src/lib/contrast';

describe('contrastRatio (paleta P02)', () => {
  it('pares de texto passam AA', () => {
    expect(contrastRatio('#f2f0ff', '#0b0a10')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#a78bfa', '#0b0a10')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#0b0a10', '#c6ff00')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#a09cb0', '#0b0a10')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#f2f0ff', '#17141f')).toBeGreaterThanOrEqual(4.5);
  });
  it('roxo da marca só em títulos grandes', () => {
    expect(contrastRatio('#7c3aed', '#0b0a10')).toBeGreaterThanOrEqual(3); // só títulos ≥ 48 px
    expect(contrastRatio('#7c3aed', '#0b0a10')).toBeLessThan(4.5); // por isso nunca em texto pequeno
  });
});

describe('tokens.css', () => {
  const css = readFileSync('src/styles/tokens.css', 'utf8');
  const tokens = {
    bg: '#0b0a10',
    deep: '#060509',
    card: '#17141f',
    text: '#f2f0ff',
    muted: '#a09cb0',
    line: '#2a2635',
    brand: '#7c3aed',
    'brand-text': '#a78bfa',
    action: '#c6ff00',
    'on-action': '#0b0a10',
  };
  for (const [nome, valor] of Object.entries(tokens)) {
    it(`--c-${nome} vale ${valor}`, () => {
      expect(css).toMatch(new RegExp(String.raw`--c-${nome}:\s*${valor}\b`));
    });
  }
});

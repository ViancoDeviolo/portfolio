import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../../src/lib/contrast';

describe('contrastRatio (paleta T1 e tema claro)', () => {
  it('pares de texto passam AA', () => {
    // escuro (T1)
    expect(contrastRatio('#d6ffe3', '#040a06')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#5cff9e', '#040a06')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#04120a', '#39ff88')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#7fa88c', '#040a06')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#1fbf5b', '#040a06')).toBeGreaterThanOrEqual(3);
    expect(contrastRatio('#d6ffe3', '#0b1a10')).toBeGreaterThanOrEqual(4.5);
    // claro
    expect(contrastRatio('#0b0d14', '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#4a4f63', '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#141a3e', '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#0b0d14', '#f6c760')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#0b0d14', '#efefef')).toBeGreaterThanOrEqual(4.5);
  });
  it('regra documentada: amarelo nunca é texto', () => {
    expect(contrastRatio('#f6c760', '#ffffff')).toBeLessThan(3);
  });
});

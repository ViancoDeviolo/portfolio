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
  it('texto da capa sobre o pior caso do feixe do radar (escuro, --radar-beam 0,55)', () => {
    const mix = (fg: number, bg: number) => Math.round(fg * 0.55 + bg * 0.45);
    const hex = (c: number[]) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
    const blended = hex([mix(0x1f, 0x04), mix(0xbf, 0x0a), mix(0x5b, 0x06)]);
    expect(contrastRatio('#5cff9e', blended)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#d6ffe3', blended)).toBeGreaterThanOrEqual(4.5);
  });
});

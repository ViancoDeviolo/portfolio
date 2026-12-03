import { describe, expect, it } from 'vitest';
import { initialTheme } from '../../src/scripts/theme';

describe('initialTheme: escolha salva, depois o sistema, depois escuro', () => {
  it('a escolha salva vence o sistema', () => {
    expect(initialTheme('light', false)).toBe('light');
    expect(initialTheme('dark', true)).toBe('dark');
  });
  it('sem escolha, segue o sistema', () => {
    expect(initialTheme(null, true)).toBe('light');
    expect(initialTheme(null, false)).toBe('dark');
  });
  it('valor salvo inválido é ignorado', () => {
    expect(initialTheme('foo', true)).toBe('light');
    expect(initialTheme('foo', false)).toBe('dark');
  });
});

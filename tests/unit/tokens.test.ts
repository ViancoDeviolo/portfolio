import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Os quatro blocos de tema de tokens.css: (a) escuro, (b) claro escolhido, (c) claro do sistema sem JS, (d) impressão.
const css = readFileSync('src/styles/tokens.css', 'utf8');
const block = (re: RegExp) => {
  const body = css.match(re)?.[1] ?? '';
  return Object.fromEntries([...body.matchAll(/(--c-[\w-]+|--radar-[\w-]+|color-scheme):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
};
const dark = block(/^:root \{([^}]*)\}/m);
const light = block(/:root\[data-theme='light'\] \{([^}]*)\}/);
const system = block(/:root:not\(\[data-theme\]\) \{([^}]*)\}/);
const print = block(/:root:root \{([^}]*)\}/);

const roles = ['bg', 'deep', 'card', 'text', 'muted', 'line', 'brand', 'brand-text', 'action', 'on-action'];
const values = (list: string) => Object.fromEntries(list.split(' ').map((v, i) => [`--c-${roles[i]}`, v]));

describe('tokens.css', () => {
  it('cada tema define os mesmos tokens', () => {
    const names = Object.keys(dark).sort();
    expect(names).toContain('color-scheme');
    expect(names).toContain('--radar-beam');
    expect(names).toContain('--c-decided-line');
    for (const b of [light, system, print]) expect(Object.keys(b).sort()).toEqual(names);
  });

  it('escuro vale a T1', () => {
    expect(dark).toMatchObject(values('#040a06 #020503 #0b1a10 #d6ffe3 #7fa88c #173a24 #1fbf5b #5cff9e #39ff88 #04120a'));
    expect(dark['color-scheme']).toBe('dark');
  });

  it('claro vale branco + marinho + amarelo', () => {
    expect(light).toMatchObject(values('#ffffff #f2f2f2 #efefef #0b0d14 #4a4f63 #d6d6dc #141a3e #141a3e #f6c760 #0b0d14'));
    expect(light['color-scheme']).toBe('light');
    expect(system).toEqual(light);
    expect(print).toEqual(light);
  });
});

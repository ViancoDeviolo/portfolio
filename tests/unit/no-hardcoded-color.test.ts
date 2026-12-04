import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Cor só em src/styles/tokens.css: o resto usa var(--c-*), e os dois temas trocam tudo de uma vez.
const COLOR = /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i;

const files = readdirSync('src', { recursive: true })
  .map((f) => join('src', String(f)).replaceAll('\\', '/'))
  .filter((f) => f !== 'src/styles/tokens.css');

// No CSS só o valor das declarações (entre ":" e ";"), para não pegar seletor de id.
const cssHits = (css: string) =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/:([^;{}]+)(?=[;}])/g)].map((m) => m[1].trim()).filter((v) => COLOR.test(v));

// No TS/TSX, hex em qualquer lugar (literal, template de shader ou comentário que documenta a cor), mais rgb()/hsl().
const TS_COLOR = /(?<![\w-])#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/gi;

describe('sem cor fixa', () => {
  it('nenhuma cor fixa fora de tokens.css', () => {
    const hits = files.flatMap((f) => {
      const src = /\.(css|astro|tsx?)$/.test(f) ? readFileSync(f, 'utf8') : '';
      let found: string[] = [];
      if (f.endsWith('.css')) found = cssHits(src);
      else if (f.endsWith('.astro')) found = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].flatMap((m) => cssHits(m[1]));
      else if (/\.tsx?$/.test(f)) found = src.match(TS_COLOR) ?? [];
      return found.map((h) => `${f}: ${h}`);
    });
    expect(hits).toEqual([]);
  });
});

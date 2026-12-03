import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Trava a paleta P02: nada do amarelo/laranja/verde do redesign anterior volta pelo build, pelo favicon ou pelos tokens.
const OLD_HEX = /#(ffc83d|ff5a1f|55db9c)\b/gi;
const OLD_TOKENS = /--c-(mao|ia|ink|paper|ok)\b/g;

const files = (dir: string, exts: RegExp) =>
  readdirSync(dir, { recursive: true })
    .map(String)
    .filter((f) => exts.test(f))
    .map((f) => join(dir, f));

const hits = (paths: string[], re: RegExp) =>
  paths.flatMap((p) => (readFileSync(p, 'utf8').match(re) ?? []).map((m) => `${p}: ${m}`));

describe('paleta P02', () => {
  it('dist/ sem as cores antigas em .html, .css, .svg e .js', () => {
    expect(hits(files('dist', /\.(html|css|svg|js)$/), OLD_HEX)).toEqual([]);
  });

  it('public/favicon.svg sem as cores antigas', () => {
    expect(hits(['public/favicon.svg'], OLD_HEX)).toEqual([]);
  });

  it('src/ sem os tokens antigos', () => {
    expect(hits(files('src', /\.[a-z]+$/), OLD_TOKENS)).toEqual([]);
  });
});

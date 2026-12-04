import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Trava a paleta T1: nada da P02 (roxo e neon) nem do redesign anterior volta pelo build, pelo favicon ou pelo código.
const OLD_HEX = /#(7c3aed|a78bfa|c6ff00|0b0a10|17141f|f2f0ff|a09cb0|2a2635|060509|ffc83d|ff5a1f|55db9c)\b/gi;
const OLD_TOKENS = /--c-(mao|ia|ink|paper|ok)\b/g;

const files = (dir: string, exts: RegExp) =>
  readdirSync(dir, { recursive: true })
    .map(String)
    .filter((f) => exts.test(f))
    .map((f) => join(dir, f));

const hits = (paths: string[], re: RegExp) =>
  paths.flatMap((p) => (readFileSync(p, 'utf8').match(re) ?? []).map((m) => `${p}: ${m}`));

describe('paleta T1', () => {
  it('dist/ sem as cores antigas em .html, .css, .svg e .js', () => {
    expect(hits(files('dist', /\.(html|css|svg|js)$/), OLD_HEX)).toEqual([]);
  });

  it('public/favicon.svg sem as cores antigas', () => {
    expect(hits(['public/favicon.svg'], OLD_HEX)).toEqual([]);
  });

  it('src/ sem os tokens antigos', () => {
    expect(hits(files('src', /\.[a-z]+$/), OLD_TOKENS)).toEqual([]);
  });

  it('src/ sem cor P02 nem antiga', () => {
    expect(hits(files('src', /\.[a-z]+$/), OLD_HEX)).toEqual([]);
  });
});

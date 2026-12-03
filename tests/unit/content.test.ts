import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml'; // transitiva (vem com o Astro); sem dependência nova
import { projectSchema, siteSchema } from '../../src/lib/schema';

const root = resolve(__dirname, '../..');
const dir = `${root}/src/content/projects`;
const read = (f: string) => parse(readFileSync(f, 'utf8'));
const projects = (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.yaml')) : [])
  .map((f) => ({ id: f.replace(/\.yaml$/, ''), ...read(`${dir}/${f}`) }))
  .sort((a, b) => a.order - b.order);
const siteFile = `${root}/src/content/site.yaml`;
const site = existsSync(siteFile) ? read(siteFile).site : undefined;

describe('conteúdo do site', () => {
  it('fichas na ordem do §5.4, por lado', () => {
    expect(projects.filter((p) => p.side === 'fund').map((p) => p.id)).toEqual(['banco-java', 'calculadoras']);
    expect(projects.filter((p) => p.side === 'ia').map((p) => p.id)).toEqual(['arapuca', 'easyfood', 'analitic-blitz', 'nfe-hub', 'renovacao-apolices']);
  });

  it('a stack cita as IAs que o próprio texto do projeto cita; nenhum projeto tem "asked" ainda', () => {
    const ais = (id: string) => projects.find((p) => p.id === id).stack.filter((s: string) => /Claude|ChatGPT|GPT|Gemini|Copilot/.test(s));
    expect(ais('arapuca')).toEqual(['Claude', 'Claude Code']);
    for (const id of ['analitic-blitz', 'easyfood', 'nfe-hub']) expect(ais(id), id).toEqual(['Claude']);
    expect(ais('renovacao-apolices')).toEqual(['Claude', 'ChatGPT']);
    for (const id of ['banco-java', 'calculadoras']) expect(ais(id), id).toEqual([]);
    for (const p of projects) expect(p.asked, p.id).toBeUndefined();
  });

  it('Calculadoras aponta para os dois repositórios', () => {
    const calc = projects.find((p) => p.id === 'calculadoras');
    expect(calc.repo.links.map((r: { url: string }) => r.url)).toEqual([
      'https://github.com/ViancoDeviolo/calculadora-java',
      'https://github.com/ViancoDeviolo/calculadora-python',
    ]);
  });

  it('site.yaml e fichas passam nos esquemas', () => {
    expect(siteSchema.safeParse(site).error?.issues).toBeUndefined();
    expect(projects).toHaveLength(7);
    for (const { id, ...p } of projects) expect(projectSchema.safeParse(p).error?.issues, id).toBeUndefined();
  });

  it('texto novo tem PT e EN; trechos da comparação cabem em 220 caracteres', () => {
    const texts = [
      site.about, site.comparison.prompt,
      ...site.method,
      ...Object.values<{ title: object; sub: object }>(site.heroLabels).flatMap((h) => [h.title, h.sub]),
      ...Object.values<object>(site.ui.blocks), site.ui.noAi,
      ...site.comparison.answers.map((a: { excerpt: object }) => a.excerpt),
      ...site.evolution.flatMap((e: { label: object; before: object; after: object }) => [e.label, e.before, e.after]),
    ] as { pt: string; en: string }[];
    for (const t of texts) {
      expect(t.pt?.trim().length).toBeGreaterThan(0);
      expect(t.en?.trim().length).toBeGreaterThan(0);
    }
    for (const a of site.comparison.answers) expect(a.excerpt.pt.length).toBeLessThanOrEqual(220);
  });
});

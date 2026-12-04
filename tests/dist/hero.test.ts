import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml'; // transitiva (vem com o Astro)
import { load } from './html';
import { formatMonthYearShort } from '../../src/lib/date';

const { heroBadge, concept, heroFoot, ui, nav } = parse(readFileSync('src/content/site.yaml', 'utf8')).site;

describe('capa', () => {
  it.each([
    ['index.html', 'pt'],
    ['en/index.html', 'en'],
  ] as const)('%s', (file, lang) => {
    const $ = load(file);
    expect($('main section#top[data-hero]').length).toBe(1);

    // nome em dupla tipográfica
    const h1 = $('[data-hero] h1');
    expect(h1.length).toBe(1);
    expect($('h1').length).toBe(1);
    expect($('h1[data-hero-name] span.t-mao').text()).toBe('Lucas');
    expect($('h1[data-hero-name] span.t-ia').text()).toBe('Cruz');
    expect(h1.text()).toMatch(/Lucas\s+Cruz/); // leitor de tela ouve duas palavras

    // sem fotos: o LCP é o nome
    expect($('[data-hero] img').length + $('[data-hero] picture').length).toBe(0);
    expect($('[fetchpriority]').length).toBe(0);

    // marcas de pontos (uma faixa em cada lateral) e ponto de montagem do 3D
    expect($('[data-hero] [data-globe-static] svg').length).toBe(1);
    expect($('[data-hero] [data-halftone]').length).toBe(2);
    expect($('[data-hero] #globe-stage').length).toBe(1);
    expect($.html).toMatch(/<div[^>]*id="globe-stage"[^>]*><\/div>/); // vazio no HTML: scripts/globe.ts monta a cena

    // frase do conceito, com o trecho do meio em <em>
    // (o text() do helper troca cada tag por espaço: tira o espaço que sobra antes da vírgula)
    expect($('[data-hero] p.concept').text().replace(/\s+([,.])/g, '$1')).toBe(`${concept.lead[lang]} ${concept.em[lang]}${concept.tail[lang]}`);
    expect($('[data-hero] p.concept em').text()).toBe(concept.em[lang]);

    // botões: projetos e contato
    expect($('[data-hero] a[href=#projects]').text().trim()).toBe(ui.seeProjects[lang]);
    const contact = nav.find((n: { id: string }) => n.id === 'contact').label[lang];
    expect($('[data-hero] a[href=#contact]').text().trim()).toBe(contact);

    // rodapé da capa
    const hero = $('[data-hero]').text();
    for (const f of heroFoot) expect(hero).toContain(f[lang]);

    // selo "portfólio vivo · projetos em evolução · nov 2026" (spec §4)
    const note = $('[data-hero] [data-living-note]').text();
    expect(note).toBe(`${heroBadge[lang]} · ${formatMonthYearShort(new Date(), lang)}`);
  });

  it('retícula servida como arquivo gerado no build, compartilhada pelas duas faixas', () => {
    const svg = readFileSync('dist/halftone.svg', 'utf8');
    expect(svg).toMatch(/^<svg[^>]*viewBox=/);
    expect(svg).not.toMatch(/fill="#/); // sem cor: a faixa usa o SVG como máscara e pinta com --c-brand
    const radii = [...svg.matchAll(/<pattern[^>]*>.*?r="([\d.]+)"/g)].map((m) => +m[1]);
    expect(radii.length).toBe(22);
    expect(radii).toEqual([...radii].sort((a, b) => a - b)); // os pontos só crescem: sem virada no meio
    expect(radii.at(-1)!).toBeLessThan(14 * 0.5); // os pontos não se fundem
  });

  it('radar só na capa, aria-hidden', () => {
    for (const file of ['index.html', 'en/index.html']) {
      const $ = load(file);
      expect($('[data-radar]').length).toBe(1);
      const radar = $('[data-hero] [data-radar]');
      expect(radar.length).toBe(1);
      expect(radar.attr('aria-hidden')).toBe('true');
      expect(radar.attr('style')).toBeUndefined();
    }
  });
});

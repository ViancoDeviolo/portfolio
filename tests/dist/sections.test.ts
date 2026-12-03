import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml'; // transitiva (vem com o Astro)
import { ids, load } from './html';
import { SECTION_IDS } from '../../src/lib/i18n';

const site = parse(readFileSync('src/content/site.yaml', 'utf8')).site;
const AIS = ['Claude', 'GPT', 'Gemini', 'Copilot'] as const;

const ABOUT = {
  pt: 'Estou em transição de carreira para tecnologia. Curso Engenharia de Computação na UniFECAF, com formatura prevista para 2027, e busco um estágio em desenvolvimento para começar essa nova fase.',
  en: "I'm transitioning into a career in tech. I study Computer Engineering at UniFECAF, graduating in 2027, and I'm looking for a software development internship to start this new chapter.",
};

describe.each([
  ['index.html', 'pt', '/lucas-cruz-cv.pdf', 'lucascruzcorp [arroba] gmail.com'],
  ['en/index.html', 'en', '/lucas-cruz-cv-en.pdf', 'lucascruzcorp [at] gmail.com'],
] as const)('seções %s', (file, lang, cv, noscript) => {
  const $ = load(file);

  it('telas na ordem de SECTION_IDS, cada uma com h2; sem Stack nem Sobre', () => {
    expect(ids($('main > section'))).toEqual(['top', 'projects', 'workflow', 'contact']);
    for (const id of SECTION_IDS) expect($(`section#${id} h2`).length, id).toBeGreaterThan(0);
    expect($('#stack').length).toBe(0);
    expect($('#about').length).toBe(0);
  });

  it('navegação aponta para Projetos, Como eu uso IA e Contato', () => {
    const nav = $('header nav a');
    expect(nav.nodes.map((a) => a.attrs.href.replace(/^.*#/, '#'))).toEqual(['#projects', '#workflow', '#contact']);
    const labels = { pt: ['Projetos', 'Como eu uso IA', 'Contato'], en: ['Projects', 'How I use AI', 'Contact'] }[lang];
    expect(nav.text()).toBe(labels.join(' '));
  });

  it('tela 03: método, pedido, respostas reais e evolução; nenhuma IA sem resposta', () => {
    const wf = $('#workflow').text();
    expect($('#workflow ol.method > li').length).toBe(3);
    for (const m of site.method) expect(wf).toContain(m[lang]);
    expect(wf).toContain(site.comparison.prompt[lang]);
    const answered = site.comparison.answers.map((a: { ai: string }) => a.ai);
    expect([...answered].sort()).toEqual(['Copilot', 'GPT', 'Gemini']); // hoje: sem Claude
    for (const ai of AIS) expect(wf.includes(ai), ai).toBe(answered.includes(ai));
    expect($('#workflow [data-answer]').length).toBe(answered.length >= 3 ? answered.length : 0);
    for (const e of site.evolution) expect(wf).toContain(e.label[lang]);
    expect($('#workflow img').length).toBe(0);
  });

  it('tela 04: estudando agora e o texto curto sobre mim', () => {
    const c = $('#contact').text();
    expect(site.studyingNow).toHaveLength(3);
    for (const s of site.studyingNow) expect(c).toContain(s[lang]);
    expect(c).toContain(site.about[lang]);
    expect(site.about[lang]).toBe(ABOUT[lang]);
    expect(c).not.toContain('MAPFRE');
  });

  it('tela 04: fundo profundo, título Vamos/conversar e botões na ordem', () => {
    expect($('#contact').attr('data-tone')).toBe('deep');
    expect($('#contact h2 span.t-mao').text()).toBe(lang === 'pt' ? 'Vamos' : "Let's");
    expect($('#contact h2 span.t-ia').text()).toBe(lang === 'pt' ? 'conversar.' : 'talk.');
    const btns = $('#contact .actions a.btn');
    expect(btns.length).toBe(2);
    expect(btns.nodes[0].attrs.href).toContain('linkedin.com');
    expect(btns.nodes[0].attrs.class).toBe('btn primary');
    expect(btns.nodes[1].attrs.href).toContain('github.com');
    expect(btns.nodes[1].attrs.class).toBe('btn outline-brand');
    expect($('#contact .actions span.mail').length).toBe(1);
  });

  it('e-mail sem literal no HTML', () => {
    expect($.html).not.toContain('lucascruzcorp@gmail.com');
    expect($.html).not.toMatch(/mailto:/i);
    const mail = $('#contact a[data-user=lucascruzcorp]');
    expect(mail.length).toBe(1);
    expect(mail.attr('data-domain')).toBe('gmail.com');
    expect(mail.attr('href')).toBeUndefined();
    expect($('#contact noscript').text()).toBe(noscript);
  });

  it('links externos e CV', () => {
    expect($('#contact a[href="https://www.linkedin.com/in/lucas-alves-cruz/"]').attr('rel')).toBe('noopener noreferrer');
    expect($('#contact a[href="https://github.com/ViancoDeviolo"]').attr('rel')).toBe('noopener noreferrer');
    expect($(`#contact a[href="${cv}"]`).length).toBe(1);
  });
});

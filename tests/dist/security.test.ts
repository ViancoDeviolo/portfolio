import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { externalLinks, load, resourceUrls, tags } from './html';
import { inlineScriptHashes, inlineStyleHashes } from '../../src/lib/csp';
import { SITE_URL } from '../../astro.config.mjs';

const SITE_ORIGIN = new URL(SITE_URL).origin;
const PAGES = ['index.html', 'en/index.html', 'privacidade/index.html', 'en/privacy/index.html', 'termos/index.html', 'en/terms/index.html'];

const distHtml = () => readdirSync('dist', { recursive: true }).map(String).filter((f) => f.endsWith('.html'));

describe.each(PAGES)('superfície %s', (file) => {
  const { html } = load(file);
  // Script e style embutidos só entram com o hash na CSP (scripts/csp-hashes.mjs); nunca 'unsafe-inline'.
  it('script e style embutidos só com hash no dist/_headers, sem atributo style', () => {
    const headers = readFileSync('dist/_headers', 'utf8');
    expect(headers).not.toContain('unsafe-');
    for (const h of inlineScriptHashes(html)) expect(headers.match(/script-src[^;]*/)![0]).toContain(h);
    for (const h of inlineStyleHashes(html)) expect(headers.match(/style-src[^;]*/)![0]).toContain(h);
    expect(html).not.toMatch(/\sstyle="/);
  });
  it('nenhum recurso de terceiros', () => {
    const own = (u: string) => new URL(u, SITE_URL).origin === SITE_ORIGIN;
    expect(resourceUrls(html).filter((u) => !own(u))).toEqual([]);
  });
  it('canonical e alternate só apontam para o próprio site', () => {
    for (const u of resourceUrls(html, ['canonical', 'alternate'])) expect(new URL(u, SITE_URL).origin).toBe(SITE_ORIGIN);
  });
  it('links externos com noopener noreferrer', () => {
    for (const a of externalLinks(html)) expect(a.rel, a.href).toBe('noopener noreferrer');
  });
});

it('o matcher enxerga elementos (não passa vazio)', () => {
  const { html } = load('index.html');
  expect(tags(html, 'a').length).toBeGreaterThan(0);
  expect(tags(html, 'script').length).toBeGreaterThan(0);
  expect(resourceUrls(html).length).toBeGreaterThan(0);
  expect(externalLinks(html).length).toBeGreaterThan(0);
});

it('three fora do caminho crítico', () => {
  for (const page of ['index.html', 'en/index.html']) {
    const { html } = load(page);
    const files = [...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="([^"]+)"/g), ...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
    expect(files.length, page).toBeGreaterThan(0);
    for (const f of files) expect(readFileSync(join('dist', new URL(f, SITE_URL).pathname), 'utf8'), `${page} -> ${f}`).not.toContain('WebGLRenderer');
    // React também fica fora: só scripts/globe.ts o pede, por import(), depois do load e da primeira interação.
    for (const f of files) expect(readFileSync(join('dist', new URL(f, SITE_URL).pathname), 'utf8'), `${page} -> ${f}`).not.toMatch(/createRoot|hydrateRoot/);
  }
});

it('todo <script> e <style> embutido tem hash no dist/_headers', () => {
  const headers = readFileSync('dist/_headers', 'utf8');
  for (const f of distHtml()) {
    const html = readFileSync(join('dist', f), 'utf8');
    for (const h of inlineScriptHashes(html)) expect(headers.match(/script-src[^;]*/)![0], f).toContain(h);
    for (const h of inlineStyleHashes(html)) expect(headers.match(/style-src[^;]*/)![0], f).toContain(h);
  }
});

it('o único script embutido é o de tema: um hash no script-src, sem unsafe-inline', () => {
  const src = readFileSync('dist/_headers', 'utf8').match(/script-src[^;]*/)![0];
  expect(src.match(/'sha256-/g)).toHaveLength(1);
  expect(src).not.toContain('unsafe-inline');
});

describe.each(PAGES)('script de tema %s', (file) => {
  const head = load(file).html.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? '';
  const [, attrs = '', body = ''] = head.match(/<script\b([^>]*)>([\s\S]*?)<\/script>/) ?? [];
  it('é o primeiro <script> do <head>, sem module, defer nem src', () => {
    expect(attrs).not.toMatch(/type=|defer|async|src=/);
    expect(body).toContain('localStorage');
  });
  // A mesma regra de src/scripts/theme.ts (initialTheme): salvo válido, depois o sistema, depois escuro.
  it('segue a ordem de initialTheme', () => {
    for (const s of ["'light'", "'dark'", 'prefers-color-scheme: light', 'try', 'catch']) expect(body).toContain(s);
  });
});

it('nenhum atributo style no HTML', () => {
  for (const f of distHtml()) expect(readFileSync(join('dist', f), 'utf8'), f).not.toMatch(/\sstyle=/);
});

it('o build publica o _headers com a CSP', () => {
  expect(readFileSync('dist/_headers', 'utf8')).toContain('Content-Security-Policy');
});

it('404.html existe, com noindex e links para as duas home', () => {
  const { html } = load('404.html');
  expect(html).toContain('<meta name="robots" content="noindex"');
  const hrefs = tags(html, 'a').map((a) => a.href);
  expect(hrefs).toContain('/');
  expect(hrefs).toContain('/en/');
  expect(tags(html, 'h1')).toHaveLength(1);
});

describe.each(['index.html', 'en/index.html', 'privacidade/index.html', 'en/privacy/index.html', 'termos/index.html', 'en/terms/index.html'])('Open Graph %s', (file) => {
  const { html } = load(file);
  const og = (p: string) => html.match(new RegExp(`<meta (?:property|name)="${p}" content="([^"]*)"`))?.[1];
  it('tags completas, URLs absolutas e do próprio site', () => {
    for (const p of ['og:title', 'og:description', 'og:url', 'og:locale', 'og:locale:alternate', 'og:image', 'og:image:alt']) expect(og(p), p).toBeTruthy();
    expect(og('og:type')).toBe('website');
    expect(og('twitter:card')).toBe('summary_large_image');
    for (const p of ['og:url', 'og:image']) expect(new URL(og(p)!).origin, p).toBe(SITE_ORIGIN);
    expect(og('og:url')).toBe(resourceUrls(html, ['canonical'])[0]);
  });
});

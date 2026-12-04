import { test, expect, type Page } from '@playwright/test';

// O projeto "no-webgl" roda o Chromium com --disable-3d-apis (playwright.config.ts).
const noWebgl = (name: string) => name === 'no-webgl';
const toFrame = (page: Page) => page.locator('[data-project-screen] [data-media-frame]').first().scrollIntoViewIfNeeded();
// A cena só baixa depois do load e da primeira interação (scripts/globe.ts).
const interact = async (page: Page) => {
  await page.waitForLoadState('load');
  await page.keyboard.press('Shift');
};

// Cor de um token já resolvida pelo navegador (rgb), para os testes valerem em qualquer tema.
const token = (page: Page, name: string) =>
  page.evaluate((n) => {
    const el = document.createElement('i');
    el.style.color = `var(${n})`;
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  }, name);

// Sem WebGL2 (ex.: navegador headless sem GL), o certo é o globo estático: o teste afirma esse caminho em vez de pular.
const webgl2 = (page: Page) => page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));

test('cena 3D assume a capa e a moldura do primeiro projeto com um único canvas', async ({ page }, info) => {
  test.skip(noWebgl(info.project.name));
  await page.goto('/');
  if (!(await webgl2(page))) return assertStatic(page);
  await page.waitForLoadState('load');
  await page.waitForTimeout(1000);
  expect(await page.locator('canvas').count(), 'sem interação, nada de cena').toBe(0);
  await interact(page);
  await expect(page.locator('html')).toHaveAttribute('data-globe-live', '', { timeout: 15_000 });
  await toFrame(page);
  await expect(page.locator('html')).toHaveAttribute('data-globe-state', /^frame:[a-z-]+$/);
  expect(await page.locator('canvas').count()).toBe(1);
  // o estático some por opacidade (continua no layout: a cena lê a posição dele)
  await expect(page.locator('[data-hero] [data-globe-static]')).toHaveCSS('opacity', '0');
});

test('o laço da cena para longe das telas do globo e volta nos projetos', async ({ page }, info) => {
  test.skip(noWebgl(info.project.name));
  // conta as chamadas de desenho WebGL: é o canvas da cena quem desenha
  await page.addInitScript(() => {
    if (typeof WebGL2RenderingContext === 'undefined') return;
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      (window as any).__draws = ((window as any).__draws ?? 0) + 1;
      return draw.apply(this, args);
    };
  });
  await page.goto('/');
  if (!(await webgl2(page))) return assertStatic(page);
  await interact(page);
  await expect(page.locator('html')).toHaveAttribute('data-globe-live', '', { timeout: 15_000 });
  await expect(page.locator('html')).not.toHaveAttribute('data-globe-paused');
  const frames = () => page.evaluate(() => (window as any).__draws ?? 0);
  await expect.poll(frames).toBeGreaterThan(0);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.locator('html')).toHaveAttribute('data-globe-paused', '');
  const a = await frames();
  await page.waitForTimeout(500);
  expect(await frames()).toBe(a);
  await toFrame(page);
  await expect(page.locator('html')).not.toHaveAttribute('data-globe-paused');
  await expect.poll(frames).toBeGreaterThan(a);
});

const staysStatic = async (page: Page) => {
  await page.goto('/');
  await assertStatic(page);
};

async function assertStatic(page: Page) {
  await interact(page);
  await page.waitForTimeout(1500); // tempo de sobra para a cena tentar montar
  await toFrame(page);
  await page.waitForTimeout(500);
  expect(await page.locator('canvas').count()).toBe(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-globe-live');
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.locator('[data-hero] [data-globe-static]')).toBeVisible();
  await expect(page.locator('[data-hero] [data-globe-static]')).toHaveCSS('opacity', '1');
};

test('movimento reduzido: sem canvas, globo estático visível', async ({ page }, info) => {
  test.skip(noWebgl(info.project.name));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await staysStatic(page);
});

test('movimento reduzido: globo na cor da marca e molduras pontilhadas em --c-brand', async ({ page }, info) => {
  test.skip(noWebgl(info.project.name));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await staysStatic(page);
  await expect(page.locator('[data-hero] [data-globe-static]')).toHaveCSS('color', await token(page, '--c-brand'));
  for (const f of await page.locator('[data-media-frame]').all()) {
    await expect(f).toHaveCSS('border-top-style', 'dotted');
    await expect(f).toHaveCSS('border-top-color', await token(page, '--c-brand'));
  }
});

test('cena viva: o estado passa por hero e frame:<id> ao rolar', async ({ page }, info) => {
  test.skip(noWebgl(info.project.name));
  await page.goto('/');
  if (!(await webgl2(page))) return assertStatic(page);
  await interact(page);
  await expect(page.locator('html')).toHaveAttribute('data-globe-live', '', { timeout: 15_000 });
  await expect(page.locator('html')).toHaveAttribute('data-globe-state', 'hero');
  await toFrame(page);
  await expect(page.locator('html')).toHaveAttribute('data-globe-state', /^frame:[a-z-]+$/);
});

test('sem WebGL: sem canvas, globo estático visível', async ({ page }, info) => {
  test.skip(!noWebgl(info.project.name));
  await staysStatic(page);
});

test('o LCP da capa não é o canvas', async ({ page, browserName }, info) => {
  test.skip(noWebgl(info.project.name) || browserName !== 'chromium', 'LCP só no Chromium');
  // observador registrado antes de tudo: guarda cada candidato a LCP desde o início da página
  await page.addInitScript(() => {
    (window as any).__lcp = [];
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) (window as any).__lcp.push((e as PerformanceEntry & { element?: Element }).element?.tagName ?? '?');
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  await page.goto('/');
  await page.waitForFunction(() => (window as any).__lcp.length > 0); // o LCP da capa já saiu; a interação encerra a medição
  await interact(page);
  await expect(page.locator('html')).toHaveAttribute('data-globe-live', '', { timeout: 15_000 });
  await page.waitForTimeout(500);
  const tags: string[] = await page.evaluate(() => (window as any).__lcp);
  expect(tags.length).toBeGreaterThan(0);
  expect(tags).not.toContain('CANVAS');
});

// ── Momentos e microinterações (Task 9): só animam o que já está no HTML estático.
const opacityNow = (page: Page, sel: string) =>
  page.locator(sel).evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));

test('movimento reduzido: respostas e textos visíveis sem esperar', async ({ page }, info) => {
  test.skip(noWebgl(info.project.name));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForLoadState('load');
  await page.locator('#workflow .answers').scrollIntoViewIfNeeded();
  expect(await page.locator('#workflow [data-answer]').count()).toBe(3);
  expect(await opacityNow(page, '#workflow [data-answer]')).toEqual(['1', '1', '1']);
  await page.locator('#projects').scrollIntoViewIfNeeded();
  for (const o of await opacityNow(page, '#projects [data-reveal]')) expect(o).toBe('1');
  expect(await page.locator('[data-hero] .name span').evaluateAll((els) => els.flatMap((e) => e.getAnimations()).length)).toBe(0);
});

test('tela 03: botões com aria-pressed alternam a resposta em destaque', async ({ page }, info) => {
  test.skip(noWebgl(info.project.name));
  await page.goto('/');
  const buttons = page.locator('#workflow [data-answer-pick] button');
  const answers = page.locator('#workflow [data-answer]');
  await buttons.first().scrollIntoViewIfNeeded();
  expect(await buttons.count()).toBe(3);
  const check = async (i: number) => {
    for (let j = 0; j < 3; j++) await expect(buttons.nth(j)).toHaveAttribute('aria-pressed', String(i === j));
    await expect(page.locator('#workflow [data-answer][data-active]')).toHaveCount(1);
    await expect(answers.nth(i)).toHaveAttribute('data-active', '');
  };
  await check(0);
  await buttons.nth(1).click();
  await check(1);
  await buttons.nth(2).focus();
  await page.keyboard.press('Enter');
  await check(2);
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Space');
  await check(1);
});

test('a página escurece até o preto antes da tela 04, sem cobrir texto da 03', async ({ page }, info) => {
  test.skip(noWebgl(info.project.name));
  await page.goto('/');
  const dusk = page.locator('#workflow [data-dusk]');
  const box = async (sel: string) => (await page.locator(sel).boundingBox())!;
  // a faixa vem depois de todo o texto da 05 e encosta na 06
  const [last, d, c] = [await box('#workflow .evolution'), await box('#workflow [data-dusk]'), await box('#contact')];
  expect(d.y).toBeGreaterThanOrEqual(last.y + last.height);
  expect(Math.abs(d.y + d.height - c.y)).toBeLessThan(1);
  const bg = await dusk.evaluate((e) => getComputedStyle(e).backgroundImage);
  expect(bg.startsWith('linear-gradient(') && bg.endsWith(`${await token(page, '--c-deep')})`)).toBe(true);
  // com a tabela à vista e a faixa entrando, o centro da tabela continua sendo a tabela
  await dusk.evaluate((e) => scrollTo({ top: scrollY + e.getBoundingClientRect().top - innerHeight / 2, behavior: 'instant' }));
  const hit = await page.locator('#workflow .evolution').evaluate((t) => {
    const r = t.getBoundingClientRect();
    const y = Math.max(r.top, Math.min(r.bottom, innerHeight / 2) - 10);
    return t.contains(document.elementFromPoint(r.left + r.width / 2, y));
  });
  expect(hit).toBe(true);
});

const beam = (page: Page) => page.locator('[data-hero] [data-radar] .beam');

test('radar gira em CSS', async ({ page }) => {
  await page.goto('/');
  await expect(beam(page)).toHaveCSS('animation-name', 'radar-sweep');
  await expect(beam(page)).toHaveCSS('animation-duration', '8s');
});

test('radar parado com movimento reduzido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const b = beam(page);
  const name = await b.evaluate((el) => getComputedStyle(el).animationName);
  const state = await b.evaluate((el) => getComputedStyle(el).animationPlayState);
  expect(name === 'none' || state === 'paused').toBe(true);
  const deg = await b.evaluate((el) => parseFloat(getComputedStyle(el).rotate));
  expect(deg).toBeCloseTo(35, 0);
});

test('radar pausa fora da tela', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-radar]')).not.toHaveAttribute('data-radar-paused', '');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-radar]')).toHaveAttribute('data-radar-paused', '');
  await expect(beam(page)).toHaveCSS('animation-play-state', 'paused');
});

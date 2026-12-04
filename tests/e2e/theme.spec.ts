import { test, expect, type Page } from '@playwright/test';

const bg = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const toggle = (page: Page) => page.locator('header [data-theme-toggle]');
const html = (page: Page) => page.locator('html');

// Junta erros de console e da página; cada teste afirma que ficou vazio.
const errors = (page: Page) => {
  const out: string[] = [];
  page.on('console', (m) => m.type() === 'error' && out.push(m.text()));
  page.on('pageerror', (e) => out.push(e.message));
  return out;
};

test.describe('sistema claro', () => {
  test.use({ colorScheme: 'light' });

  test('sistema claro sem escolha salva → light', async ({ page }) => {
    await page.goto('/');
    await expect(html(page)).toHaveAttribute('data-theme', 'light');
    expect(await bg(page)).toBe('rgb(255, 255, 255)');
  });

  test('clique alterna, persiste e muda aria-pressed', async ({ page }) => {
    const errs = errors(page);
    await page.goto('/');
    const btn = toggle(page);
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(btn).toHaveAttribute('aria-label', 'Modo claro');
    await btn.click();
    await expect(html(page)).toHaveAttribute('data-theme', 'dark');
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    await expect(btn).toHaveAttribute('aria-label', 'Modo claro');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
    expect(await bg(page)).toBe('rgb(4, 10, 6)');
    await page.reload();
    await expect(html(page)).toHaveAttribute('data-theme', 'dark');
    await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
    await toggle(page).click();
    await expect(html(page)).toHaveAttribute('data-theme', 'light');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');
    expect(errs).toEqual([]);
  });

  test('a barra do navegador acompanha o tema escolhido', async ({ page }) => {
    await page.goto('/en/');
    await expect(toggle(page)).toHaveAttribute('aria-label', 'Light mode');
    await toggle(page).click();
    const metas = await page.locator('meta[name="theme-color"]').evaluateAll((ms) => ms.map((m) => m.getAttribute('content')));
    expect(metas).toEqual(['#040a06', '#040a06']);
  });

  test('teclado: Tab chega no botão, Enter alterna, foco visível', async ({ page }) => {
    await page.goto('/');
    const btn = toggle(page);
    for (let i = 0; i < 15 && !(await btn.evaluate((b) => b === document.activeElement)); i++) await page.keyboard.press('Tab');
    await expect(btn).toBeFocused();
    expect(await btn.evaluate((b) => getComputedStyle(b).outlineStyle)).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(html(page)).toHaveAttribute('data-theme', 'dark');
    await page.keyboard.press('Space');
    await expect(html(page)).toHaveAttribute('data-theme', 'light');
  });

  test('escolha escuro com sistema claro sobrevive ao reload', async ({ page }) => {
    await page.goto('/');
    await toggle(page).click();
    await page.goto('/en/');
    await expect(html(page)).toHaveAttribute('data-theme', 'dark');
    expect(await bg(page)).toBe('rgb(4, 10, 6)');
  });

  // Uma página nova por caso: recarregar no meio de um import() dinâmico gera erro de console no Firefox que não é do tema.
  test('localStorage com lixo ou bloqueado não quebra', async ({ context }) => {
    const junk = await context.newPage();
    const errs = errors(junk);
    await junk.addInitScript(() => localStorage.setItem('theme', 'foo'));
    await junk.goto('/');
    await expect(html(junk)).toHaveAttribute('data-theme', 'light');
    await junk.waitForLoadState('networkidle');
    expect(errs).toEqual([]);

    const blocked = await context.newPage();
    const errs2 = errors(blocked);
    await blocked.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('bloqueado', 'SecurityError'); } });
    });
    await blocked.goto('/');
    await expect(html(blocked)).toHaveAttribute('data-theme', 'light');
    await toggle(blocked).click(); // gravar falha em silêncio; a troca vale para esta página
    await expect(html(blocked)).toHaveAttribute('data-theme', 'dark');
    await blocked.waitForLoadState('networkidle');
    expect(errs2).toEqual([]);
  });

  test('sem piscar', async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => ((window as any).__t = document.documentElement.dataset.theme));
      localStorage.setItem('theme', 'dark');
    });
    await page.goto('/');
    expect(await page.evaluate(() => (window as any).__t)).toBe('dark');
  });

  test('impressão sai no claro mesmo com escuro escolhido', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
    await page.goto('/');
    await expect(html(page)).toHaveAttribute('data-theme', 'dark');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('[data-radar]')).toBeHidden();
    // print.css tira os fundos e pinta tudo com --c-text: o texto sai no marinho-escuro do claro (#0b0d14), não no verde-claro do escuro.
    expect(await page.evaluate(() => getComputedStyle(document.body).color)).toBe('rgb(11, 13, 20)');
    // as linhas finas que sobram no papel (contorno do selo de status) saem no cinza #4a4f63, não no #d6d6dc que some
    expect(await page.locator('.badge').first().evaluate((e) => getComputedStyle(e).borderTopColor)).toBe('rgb(74, 79, 99)');
  });
});

test.describe('sistema escuro', () => {
  test.use({ colorScheme: 'dark' });

  test('sistema escuro sem escolha → dark', async ({ page }) => {
    await page.goto('/');
    await expect(html(page)).toHaveAttribute('data-theme', 'dark');
    expect(await bg(page)).toBe('rgb(4, 10, 6)');
    await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
  });

  test('troca instantânea: nenhuma transição de cor ao trocar o tema', async ({ page }) => {
    await page.goto('/');
    const running = await toggle(page).evaluate((b) => {
      (b as HTMLButtonElement).click();
      return document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => (a as CSSTransition).transitionProperty);
    });
    await expect(html(page)).toHaveAttribute('data-theme', 'light');
    expect(running).toEqual([]);
  });

  test('globo troca de cor sem recarregar', async ({ page }) => {
    const errs = errors(page);
    // Grava o último vec3 enviado à GPU (o uColor do globo); sem global no código de produção.
    await page.addInitScript(() => {
      if (typeof WebGL2RenderingContext === 'undefined') return;
      const set = WebGL2RenderingContext.prototype.uniform3f;
      WebGL2RenderingContext.prototype.uniform3f = function (loc, x, y, z) {
        (window as any).__u3 = [x, y, z].map((v) => Math.round(v * 255)).join(',');
        return set.call(this, loc, x, y, z);
      };
    });
    await page.goto('/');
    test.skip(!(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))), 'sem WebGL2: globo estático');
    await page.waitForLoadState('load');
    await page.keyboard.press('Shift');
    await expect(html(page)).toHaveAttribute('data-globe-live', '', { timeout: 15_000 });
    const u3 = () => page.evaluate(() => (window as any).__u3);
    await expect.poll(u3).toBe('31,191,91'); // --c-brand escuro
    await toggle(page).click();
    await expect.poll(u3).toBe('20,26,62'); // --c-brand claro
    expect(errs).toEqual([]);
  });
});

// Botão compacto (< 30rem): a área de toque de 44 px não invade a do PT / EN (nem a do nome).
for (const width of [320, 390])
  test(`${width}: área de toque do botão de tema com 44 px, sem sobrepor PT / EN`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const r = await toggle(page).evaluate((b) => b.getBoundingClientRect().toJSON());
    const ls = await page.locator('header .lang-switch').evaluate((a) => a.getBoundingClientRect().toJSON());
    const y = r.top + r.height / 2;
    const hits = await page.evaluate(
      ([y, w]) => {
        const btn = document.querySelector('[data-theme-toggle]')!;
        return [...Array(w).keys()].filter((x) => btn.contains(document.elementFromPoint(x + 0.5, y)));
      },
      [y, width] as const,
    );
    expect(hits.length).toBeGreaterThanOrEqual(43);
    expect(Math.max(...hits) + 1).toBeLessThanOrEqual(ls.left);
    const nm = await page.locator('header .bar > .name').evaluate((a) => a.getBoundingClientRect().toJSON());
    expect(Math.min(...hits)).toBeGreaterThanOrEqual(Math.floor(nm.right));
    // a área de toque também cobre 44 px na vertical
    expect(await toggle(page).evaluate((b, x) => [-21, 21].map((d) => b.contains(document.elementFromPoint(x, b.getBoundingClientRect().top + b.getBoundingClientRect().height / 2 + d))), r.left + r.width / 2)).toEqual([true, true]);
  });

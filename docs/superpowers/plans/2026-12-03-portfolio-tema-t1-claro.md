# Tema T1 (escuro) + modo claro — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar a paleta P02 pela T1 "Radar fósforo" como modo escuro, acrescentar o radar na capa, a DM Mono na moldura de sistema e um modo claro (branco + marinho + amarelo manteiga) com botão de alternância.

**Architecture:** Todas as cores vivem em `src/styles/tokens.css`, em blocos de tema que definem exatamente os mesmos tokens `--c-*`. Os componentes só usam `var(--c-*)`. Um script mínimo no `<head>`, com hash na CSP pelo `scripts/csp-hashes.mjs` que já existe, põe `data-theme` no `<html>` antes da primeira pintura. Sem JS, uma `@media (prefers-color-scheme: light)` aplica o claro. A cena 3D lê `--c-brand` e reage à troca.

**Tech Stack:** Astro 5, Tailwind 4 (`@theme` em `global.css`), React Three Fiber (`GlobeScene.tsx`), Vitest (`tests/unit`, `tests/dist`), Playwright (`tests/e2e`), Lighthouse CI.

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-t1-radar.md` e depois `docs/superpowers/specs/2026-12-03-portfolio-tema-claro-escuro.md`. Esboços em `docs/redesign-t1/` e `docs/tema-claro/`. O conteúdo de `docs/superpowers/specs/2026-12-03-portfolio-p02-unificado.md` continua valendo: sem fotos, 4 telas, blocos "pedi / a IA fez / decidi" e texto de contato.

## Global Constraints

- Siga o `CLAUDE.md`: commits em português, **sem Co-Authored-By nem qualquer atribuição ao Claude**. Nunca dar push.
- Nomes dos tokens: manter os `--c-*` que já existem (`--c-bg`, `--c-deep`, `--c-card`, `--c-text`, `--c-muted`, `--c-line`, `--c-brand`, `--c-brand-text`, `--c-action`, `--c-on-action`). Os nomes do briefing (`--bg`, `--ink`…) são exemplos.
- Mapa de papéis para tokens: Fundo `--c-bg`, Fundo profundo `--c-deep`, Cartões `--c-card`, Texto `--c-text`, Texto secundário `--c-muted`, Linha `--c-line`, Identidade `--c-brand`, Identidade em texto `--c-brand-text`, Ação `--c-action`, Texto sobre ação `--c-on-action`.
- Escuro (T1): `#040a06`, `#020503`, `#0b1a10`, `#d6ffe3`, `#7fa88c`, `#173a24`, `#1fbf5b`, `#5cff9e`, `#39ff88`, `#04120a`.
- Claro: `#ffffff`, `#f2f2f2`, `#efefef`, `#0b0d14`, `#4a4f63`, `#d6d6dc`, `#141a3e`, `#141a3e`, `#f6c760`, `#0b0d14`.
- Nenhuma cor da P02 em lugar nenhum: `#7c3aed`, `#a78bfa`, `#c6ff00`, `#0b0a10`, `#17141f`, `#f2f0ff`, `#a09cb0`, `#2a2635`, `#060509`. Nenhuma das antigas: `#ffc83d`, `#ff5a1f`, `#55db9c`.
- Os três verdes não se trocam. `--c-brand` nunca é botão nem texto < 48 px. `--c-action` só no clicável ou "vivo", nunca em ponto decorativo. Texto corrido sempre `--c-text`.
- No claro, o amarelo nunca é texto nem linha fina sobre branco, só preenchimento.
- Nenhum hex, `rgb()` ou `hsl()` fora de `src/styles/tokens.css` no CSS (`.css` e `<style>` dos `.astro`) e no TS/TSX de `src/`. O `<meta name="theme-color">` (atributo de HTML, não CSS) é a exceção.
- CSP sem `unsafe-inline`; nada de `style=""` nem de `<script>` inline além do script de tema, que entra no hash.
- Toda animação respeita `prefers-reduced-motion`. Troca de tema instantânea, sem transição de cor.
- Fontes: só as de `public/fonts/`; nenhuma URL externa.
- `og.png` no modo escuro. Impressão e PDF sempre no claro.
- Portão (CLAUDE.md): Lighthouse performance ≥ 0,90 no desktop e ≥ 0,85 no celular, LCP < 2.500 ms no celular, acessibilidade ≥ 0,90; console limpo; `web-design-guidelines`; `review-animations` em toda animação nova.

## Review Focus

1. **Escolha salva inválida ou `localStorage` bloqueado** (modo privado, valor `"foo"`): o site cai em `prefers-color-scheme` e depois no escuro, sem erro no console. Teste na Task 4.
2. **Usuário com sistema claro que escolhe o escuro**: depois de recarregar continua escuro, e a `@media (prefers-color-scheme: light)` não sobrescreve. Teste na Task 4.
3. **Imprimir com o tema escuro ativo**: o PDF e a impressão saem no claro mesmo com `data-theme="dark"`. Teste na Task 4 (dist do PDF ou e2e com `emulateMedia({ media: 'print' })`).
4. **Trocar o tema com a cena 3D viva**: o globo muda de cor na hora, sem recarregar e sem erro de WebGL. Teste na Task 4.
5. **Radar com movimento reduzido ou fora da tela**: o feixe fica parado em ~35° e não gira enquanto a capa está fora da janela. Teste na Task 2.

---

### Task 1: Tokens dos dois temas, paleta T1 e trava de "sem cor fixa"

**Files:**
- Modify: `src/styles/tokens.css`, `src/styles/global.css:77` (`color-scheme` passa para os blocos de tema), `src/styles/print.css` (trocar `#000` por tokens)
- Modify: `src/lib/halftone.ts` (sem `fill`), `src/components/Halftone.astro` (máscara + `background-color: var(--c-brand)`)
- Modify: `src/components/islands/GlobeScene.tsx` (cor do shader por uniform `uColor`, lido de `--c-brand`)
- Modify: `public/favicon.svg`, `scripts/og-image.mjs` → regenerar `public/og.png` (`node scripts/og-image.mjs`), `src/layouts/Base.astro:28` (`theme-color`)
- Test: `tests/unit/contrast.test.ts`, `tests/unit/tokens.test.ts` (novo), `tests/dist/palette.test.ts`, `tests/unit/no-hardcoded-color.test.ts` (novo)

**Interfaces:**
- Produces: `tokens.css` com quatro blocos de tema que definem o mesmo conjunto de tokens `--c-*` e `color-scheme`: (a) `:root` = escuro; (b) `:root[data-theme='light']` = claro; (c) `@media (prefers-color-scheme: light) { :root:not([data-theme]) { … } }` = claro sem JS; (d) `@media print { :root:root { … } }` = claro na impressão (especificidade (0,2,0), vem por último e vence `[data-theme]`). Também produz os tokens de radar, que não são cor: `--radar-ring` (0.35 / 0.18), `--radar-axis` (0.25 / 0.12), `--radar-beam` (1 / 0.3); e `--c-decided-line` (`transparent` no escuro, `var(--c-action)` no claro). Ficam em todos os blocos.
- Produces: o uniform `uColor` em `GlobeScene.tsx` e `readBrand(): string`, que devolve `getComputedStyle(document.documentElement).getPropertyValue('--c-brand').trim()`. A Task 4 usa os dois.

- [ ] **Step 1: Testes que falham**

`tests/unit/contrast.test.ts`: trocar os pares da P02 por:
```ts
// escuro (T1)
expect(contrastRatio('#d6ffe3', '#040a06')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#5cff9e', '#040a06')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#04120a', '#39ff88')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#7fa88c', '#040a06')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#1fbf5b', '#040a06')).toBeGreaterThanOrEqual(3);
expect(contrastRatio('#d6ffe3', '#0b1a10')).toBeGreaterThanOrEqual(4.5);
// claro
expect(contrastRatio('#0b0d14', '#ffffff')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#4a4f63', '#ffffff')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#141a3e', '#ffffff')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#0b0d14', '#f6c760')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#0b0d14', '#efefef')).toBeGreaterThanOrEqual(4.5);
// regra documentada: amarelo nunca é texto
expect(contrastRatio('#f6c760', '#ffffff')).toBeLessThan(3);
```
O bloco `describe('tokens.css')` desse arquivo vai para `tests/unit/tokens.test.ts`. Ele analisa os quatro blocos (regex por bloco) e afirma:
- `it('cada tema define os mesmos tokens')`: o conjunto de nomes `--c-*`, `--radar-*` e `color-scheme` é igual nos quatro blocos.
- `it('escuro vale a T1')`: `:root` tem os dez valores escuros das Global Constraints.
- `it('claro vale branco + marinho + amarelo')`: o bloco (b) tem os dez valores claros, e (c) e (d) são idênticos a (b).

`tests/dist/palette.test.ts`: `OLD_HEX` passa a ser a lista P02 + antigas das Global Constraints. Manter os três `it` e acrescentar `it('src/ sem cor P02 nem antiga')` sobre `src/**`.

`tests/unit/no-hardcoded-color.test.ts`: `it('nenhuma cor fixa fora de tokens.css')` varre `src/**/*.css` (menos `tokens.css`), o conteúdo de `<style>…</style>` dos `src/**/*.astro` e `src/**/*.{ts,tsx}` com `/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i`. Espera `[]`. Para não pegar seletor de id nem âncora: no CSS, aplicar o regex só ao valor das declarações (o trecho entre `:` e `;`); no TS/TSX, só a literais de string (`/['"`]#[0-9a-f]{3,8}\b/i`), mais `rgb(`/`hsl(` em qualquer lugar. O teste deve falhar hoje em `GlobeScene.tsx` (`#7c3aed`), `halftone.ts` e `print.css`.

- [ ] **Step 2: Rodar** `npm test` → falham `contrast`, `tokens` e `no-hardcoded-color`.

- [ ] **Step 3: Implementar**
- `tokens.css`: os quatro blocos acima, com o comentário de regra atualizado para a T1.
- `print.css`: `color: var(--c-text) !important; border-color: var(--c-line) !important` no lugar de `#000`. O bloco (d) garante o claro.
- `Halftone.astro`: `mask: url('/halftone.svg') 100% 0 / 18rem auto no-repeat; background-color: var(--c-brand)`. `halftone.ts` sem `fill` (a máscara usa o alfa). Atualizar o comentário da constante `BRAND`, que sai.
- `GlobeScene.tsx`: `uniform vec3 uColor` no fragment, valor inicial `new Color(readBrand())`. `GLOBE_ALPHA` continua 0,55 aqui; a Task 2 muda.
- `favicon.svg`: fundo `#040a06`, barras `#1fbf5b` e `#39ff88`. `og-image.mjs`: `#040A06`, `#1FBF5B`, `#D6FFE3` (escuro). Regenerar `og.png`.
- `Base.astro`: dois `<meta name="theme-color">`, `content="#040a06" media="(prefers-color-scheme: dark)"` e `content="#ffffff" media="(prefers-color-scheme: light)"`.
- `git grep -niE '7c3aed|a78bfa|c6ff00|0b0a10|17141f|f2f0ff|a09cb0|2a2635|060509' -- src tests scripts public docs/CONFORMIDADE.md` tem de dar zero. Corrigir o que aparecer, inclusive em testes e2e.

- [ ] **Step 4: Rodar** `npm test && npm run build && npm run test:dist` → tudo passa. `npx playwright test tests/e2e/a11y.spec.ts tests/e2e/csp.spec.ts --workers=2` → passa.

- [ ] **Step 5: Commit** `feat(estilo): paleta T1 e tokens dos temas claro e escuro`

---

### Task 2: Radar na capa e globo a 0,4

**Files:**
- Create: `src/components/Radar.astro`
- Modify: `src/components/Hero.astro` (inserir `<Radar />` antes de `<GlobeStatic />`; script de pausa), `src/components/GlobeStatic.astro` e `src/components/islands/GlobeScene.tsx` (`GLOBE_ALPHA = 0.4`, igual nos dois)
- Test: `tests/e2e/motion.spec.ts`, `tests/dist/hero.test.ts`

**Interfaces:**
- Consumes: `--c-brand`, `--radar-ring`, `--radar-axis` e `--radar-beam` (Task 1).
- Produces: `<div class="radar" data-radar aria-hidden="true">` dentro de `[data-hero]`. A varredura fica num filho `.beam` com `animation: radar-sweep 8s linear infinite`. O atributo `data-radar-paused` no `[data-radar]` pausa a varredura.

- [ ] **Step 1: Testes que falham**
- `tests/dist/hero.test.ts`, `it('radar só na capa, aria-hidden')`: `[data-radar]` existe uma vez, dentro de `[data-hero]`, com `aria-hidden="true"` e sem atributo `style`.
- `tests/e2e/motion.spec.ts`:
  - `test('radar gira em CSS')`: `getComputedStyle(beam).animationName === 'radar-sweep'` e `animationDuration === '8s'`.
  - `test('radar parado com movimento reduzido')`: com `reducedMotion: 'reduce'`, `animationName === 'none'` ou `animationPlayState === 'paused'`, e a rotação calculada é cerca de 35°.
  - `test('radar pausa fora da tela')`: rolar até `#contact`; o `[data-radar]` ganha `data-radar-paused` e `animationPlayState === 'paused'`.

- [ ] **Step 2: Rodar** `npx playwright test tests/e2e/motion.spec.ts -g radar --workers=2` → falha.

- [ ] **Step 3: Implementar**
- `Radar.astro`: só CSS, no `<style>` do componente.
  - Quatro anéis concêntricos: bordas de 1 px em `var(--c-brand)` com `opacity: var(--radar-ring)`.
  - Eixo em cruz de 1 px com `opacity: var(--radar-axis)`.
  - `.beam`: `conic-gradient(from 0deg, transparent 0deg, var(--c-brand) 60deg, transparent 60deg)`, ou outro desenho que bata com `R13-T1-capa.png`, com `opacity: var(--radar-beam)`.
  - Centralizado no globo, mesma caixa do `[data-globe-static]`, `z-index` atrás dele.
  - `@media (prefers-reduced-motion: reduce)`: `animation: none; rotate: 35deg`.
  - `[data-radar-paused] .beam { animation-play-state: paused }`.
- Pausa fora da tela: no `<script>` do `Hero.astro` (módulo empacotado, CSP ok), um `IntersectionObserver` sobre `[data-hero]` liga e desliga `data-radar-paused`.
- `GLOBE_ALPHA = 0.4` no `GlobeScene.tsx`, e a opacidade do `GlobeStatic` igual (o comentário diz "igual ao estático").

- [ ] **Step 4: Rodar** os testes do Step 2, mais `npm run build && npm run test:dist` e `npx playwright test tests/e2e/csp.spec.ts tests/e2e/motion.spec.ts --workers=2` → passa.

- [ ] **Step 5: Commit** `feat(capa): radar com varredura atrás do globo`

---

### Task 3: DM Mono na moldura de sistema, selos, bichinhos e rótulo da decisão

**Files:**
- Modify: `src/styles/global.css` (`.eyebrow`, `.kicker`), `src/components/Header.astro` (`.pill`), `src/components/Hero.astro` (`.note`, `.foot`), `src/components/ProjectScreen.astro` (contexto, `.counter`, rótulos dos blocos, chips de stack, rótulo da decisão), `src/components/StatusBadge.astro`, `src/components/Contact.astro` (`.studying`), `src/components/Footer.astro`
- Modify: `src/scripts/critters.ts` (`INKS`), `src/components/Home.astro` (tintas)
- Test: `tests/e2e/responsive.spec.ts` ou `tests/e2e/navigation.spec.ts` (fonte), `tests/e2e/critters.spec.ts`, `tests/dist/projects.test.ts`

**Interfaces:**
- Consumes: tokens da Task 1, incluindo `--c-decided-line`.
- Produces: `font-family: var(--font-mono)` com `letter-spacing: 0.04em` em todos os rótulos em maiúsculas. Bichinhos com `data-ink` ∈ `{'brand-text','text'}`; nas telas de contato, também `'action'`.

- [ ] **Step 1: Testes que falham**
- `test('moldura de sistema em DM Mono')`: `getComputedStyle` da primeira `.pill` do cabeçalho, do `#projects-title` (kicker), do `[data-counter]`, do `[data-living-note]` e de um rótulo de bloco contém `DM Mono`. O `h1` e o `.concept` **não** contêm. Nenhuma requisição de fonte sai do próprio site (`page.on('request')` filtrando `.woff2`).
- `critters.spec.ts`, `test('tintas T1: action só no contato')`: fora de `#contact`, nenhum `[data-critter][data-ink='action']`; dentro de `#contact`, pelo menos uma das três tintas é `action`.
- `projects.test.ts`, `it('status: concluído preenchido, outros com contorno')`: o estilo fica no CSS e o dist só confere que `.badge[data-status]` existe. O visual se confere no portão.

- [ ] **Step 2: Rodar** os testes → falham.

- [ ] **Step 3: Implementar**
- Mono nos itens da lista do briefing T1 §3. O nome, os títulos, os parágrafos, os botões e o `about` ficam fora.
- `StatusBadge.astro`: `concluido` com fundo `var(--c-action)` e texto `var(--c-on-action)`; os outros com contorno `var(--c-brand-text)` e texto `var(--c-brand-text)`.
- Rótulo "O que eu decidi" (`.block[data-block='iDecided'] > .eyebrow`): cor `var(--c-brand-text)`, igual aos outros rótulos, e `text-decoration: underline 3px var(--c-decided-line)`, com `text-underline-offset`. No escuro a linha é `transparent`, como em `R13-T1-projeto.png` e na decisão do Lucas de não usar neon em rótulo. No claro fica marinho com sublinhado amarelo de 3 px.
- `critters.ts`: `INKS = ['brand-text', 'text']`. Nas telas de contato (`stage.id === 'contact'`), `['action', 'brand-text', 'text']`. Atualizar o comentário.

- [ ] **Step 4: Rodar** `npm run build && npx playwright test tests/e2e/critters.spec.ts tests/e2e/navigation.spec.ts tests/e2e/responsive.spec.ts --workers=2` e `npm test && npm run test:dist` → passa.

- [ ] **Step 5: Commit** `feat(estilo): DM Mono na interface e selos e bichinhos na T1`

---

### Task 4: Botão de tema, script sem "piscar", sem JS e globo que troca de cor

**Files:**
- Create: `src/components/ThemeToggle.astro`, `src/scripts/theme.ts` (lógica pura testável), `tests/unit/theme.test.ts`, `tests/e2e/theme.spec.ts`
- Modify: `src/layouts/Base.astro` (`<script is:inline>` como **primeiro** filho do `<head>`, sem `type="module"`), `src/components/Header.astro` (botão ao lado do `LangSwitch`), `src/components/islands/GlobeScene.tsx` (`MutationObserver` no `data-theme`), `src/content/site.yaml` ou `src/lib/i18n` (rótulos "Modo claro" / "Light mode"), `tests/e2e/nojs.spec.ts`, `tests/e2e/csp.spec.ts`, `tests/dist/security.test.ts`

**Interfaces:**
- Consumes: os blocos de tema da Task 1 e `uColor`/`readBrand()` (Task 1).
- Produces: `initialTheme(saved: string | null, prefersLight: boolean): 'light' | 'dark'` em `src/scripts/theme.ts`. A ordem é `saved` válido, depois o sistema, depois `'dark'`; qualquer valor fora de `'light'` e `'dark'` é ignorado. O script inline reproduz a mesma regra em poucas linhas, sem import, com `localStorage` em `try/catch`. Um teste dist confere que o script inline contém a mesma ordem (strings `'light'`, `'dark'` e `prefers-color-scheme: light`).
- Produces: `<button class="theme-toggle" data-theme-toggle aria-pressed="true|false" aria-label="Modo claro|Light mode">`, que fica oculto com `:root:not([data-theme]) .theme-toggle { display: none }`.

- [ ] **Step 1: Testes que falham**
- `tests/unit/theme.test.ts`: `initialTheme('light', false) === 'light'`; `initialTheme('dark', true) === 'dark'`; `initialTheme(null, true) === 'light'`; `initialTheme(null, false) === 'dark'`; `initialTheme('foo', true) === 'light'`.
- `tests/e2e/theme.spec.ts`:
  - `test('sistema claro sem escolha salva → light')`: `colorScheme: 'light'`, depois `html[data-theme="light"]` e o fundo do `body` computado `rgb(255, 255, 255)`.
  - `test('sistema escuro sem escolha → dark')`: o fundo vale `rgb(4, 10, 6)`.
  - `test('clique alterna, persiste e muda aria-pressed')`: clicar → `data-theme` troca, `aria-pressed` troca, `localStorage.theme` é gravado; `reload` → continua no tema escolhido.
  - `test('teclado: Tab chega no botão, Enter alterna, foco visível')`.
  - `test('escolha escuro com sistema claro sobrevive ao reload')` (Review Focus 2).
  - `test('localStorage com lixo ou bloqueado não quebra')`: `addInitScript` grava `theme='foo'` → segue o sistema, e o console fica sem erro (Review Focus 1).
  - `test('sem piscar')`: um `addInitScript` registra, no `DOMContentLoaded`, o `document.documentElement.dataset.theme` em `window.__t`; o valor já é o tema certo. O dist test confere que o script de tema é o primeiro `<script>` do `<head>` e não é `module`/`defer`.
  - `test('globo troca de cor sem recarregar')`: só nos projetos com WebGL. Clicar no botão → o pixel do canvas no centro do globo muda de matiz, ou o uniform exposto em `window.__globeColor` muda. Sem erro no console (Review Focus 4).
  - `test('impressão sai no claro mesmo com escuro escolhido')`: `emulateMedia({ media: 'print' })` com `data-theme="dark"` → o `--c-bg` computado vale `#ffffff` (Review Focus 3).
- `nojs.spec.ts`: `test('sem JS segue o sistema e esconde o botão')` com `javaScriptEnabled: false`, `colorScheme: 'light'` → fundo branco, `.theme-toggle` não visível. Com `'dark'` → fundo `rgb(4, 10, 6)`.
- `csp.spec.ts`: rodar o caso de "sem violações" nos dois temas (`colorScheme` light e dark).
- `security.test.ts`: o `_headers` ganha exatamente um hash de script, e o `script-src` continua sem `unsafe-inline`.

- [ ] **Step 2: Rodar** `npm test` e `npm run build && npx playwright test tests/e2e/theme.spec.ts tests/e2e/nojs.spec.ts --workers=2` → falham.

- [ ] **Step 3: Implementar**
- Script inline no `Base.astro`: `try { s = localStorage.getItem('theme') } catch {}` → `document.documentElement.dataset.theme = …`. Mínimo, sem dependência. O `csp-hashes.mjs` já calcula o hash.
- `ThemeToggle.astro`: botão-pílula com sol e lua em SVG `currentColor`, desenhado como em `R14-escuro-x-claro.png`. O `<script>` empacotado importa `src/scripts/theme.ts`; no clique, troca o `data-theme`, grava em `try/catch`, atualiza `aria-pressed` e o `aria-label` fica estável. Sem `transition` de cor. Foco visível com o anel do site. Alvo ≥ 44 px (`--target`).
- `GlobeScene.tsx`: um `MutationObserver` em `document.documentElement`, com `attributeFilter: ['data-theme']`, faz `material.uniforms.uColor.value.set(readBrand())`. Desconectar no unmount.
- O `header-tone.ts` continua funcionando: ele só troca `data-tone`, e os tokens resolvem a cor.

- [ ] **Step 4: Rodar** `npm test && npm run build && npm run test:dist && npx playwright test tests/e2e/theme.spec.ts tests/e2e/nojs.spec.ts tests/e2e/csp.spec.ts tests/e2e/keyboard.spec.ts tests/e2e/a11y.spec.ts --workers=2` → passa. O `a11y.spec.ts` também roda com `colorScheme: 'light'` (acrescentar o laço nos dois temas).

- [ ] **Step 5: Commit** `feat: modo claro com botão de alternância e sem piscar ao carregar`

---

### Task 5: Portão final e documentação

**Files:**
- Modify: `docs/CONFORMIDADE.md` (contraste nas duas paletas, teclado no botão de tema, movimento do radar, sem cor fixa), `CLAUDE.md` (apontar a spec visual vigente: T1 + tema claro)
- Test: suíte inteira

- [ ] **Step 1:** Rodar `npm test`, `npm run build`, `npm run test:dist` e `npx playwright test --workers=2` → tudo verde. Anotar as falhas instáveis conhecidas, se aparecerem.
- [ ] **Step 2:** Lighthouse (o mesmo comando do CI, mediana de 5) no celular e no desktop → performance ≥ 0,90 no desktop e ≥ 0,85 no celular, LCP < 2.500 ms no celular, acessibilidade ≥ 0,90. Rodar nos dois temas (`colorScheme`).
- [ ] **Step 3:** Chrome DevTools MCP: console limpo em `/` e `/en/` nos dois temas. Screenshots a 1440 e a 390 px da capa, de um projeto e do contato, comparados com `R13-T1-*.png` e `R14-claro-prancha.png`. As diferenças de composição vão para o relatório.
- [ ] **Step 4:** Skills: `review-animations` (varredura do radar, ausência de transição na troca de tema, globo trocando cor) e `web-design-guidelines` (botão de tema, mono). Corrigir o que for apontado dentro do design.
- [ ] **Step 5:** Rodar `/ponytail-debt` e listar os marcadores no relatório.
- [ ] **Step 6: Commit** `docs: conformidade e guia do tema T1 com modo claro`

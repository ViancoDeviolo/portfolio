# Paleta P02, sem foto e áreas unificadas — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar o site para a paleta P02 (preto, roxo, verde neon), tirar as fotos e juntar "à mão" e "com IA" numa só área de projetos com os blocos "O que eu pedi à IA / O que a IA fez / O que eu decidi".

**Architecture:** Site Astro estático já existente. As 6 telas viram 4 (`top`, `projects`, `workflow`, `contact`). Todos os 7 projetos passam por um único `ProjectScreen.astro`, ordenados por `order`; `side` só decide entre os blocos de IA e o texto fixo de "sem IA". A cena 3D, a retícula, os bichinhos e a CSP com hashes continuam, só trocam de cor e de paradas.

**Tech Stack:** Astro 5, Tailwind v4 (`@theme`), React + R3F (só o globo), Zod (`astro/zod`), Vitest (`unit` e `dist`), Playwright.

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-p02-unificado.md` (altera `docs/superpowers/specs/2026-11-24-portfolio-redesign-visual-design.md`; o que ela não muda continua valendo). Esboços em `docs/redesign-p02/`.

## Global Constraints

- Paleta P02, nomes de token fixos (usar só estes em código novo):
  `--c-bg: #0b0a10` · `--c-deep: #060509` · `--c-card: #17141f` · `--c-text: #f2f0ff` · `--c-muted: #a09cb0` · `--c-line: #2a2635` · `--c-brand: #7c3aed` · `--c-brand-text: #a78bfa` · `--c-action: #c6ff00` · `--c-on-action: #0b0a10`.
- `--c-brand` nunca em texto menor que 48 px; texto pequeno roxo usa `--c-brand-text`.
- `--c-action` só no que é clicável ou "vivo" (botões primários, PT/EN, selo `concluído`, ponto do "portfólio vivo"); nunca em texto corrido. Uma só cor de ação; botão secundário é contorno em `--c-brand-text` ou `--c-text`.
- **Sem amarelo e sem laranja** em lugar nenhum: nenhum `#ffc83d`, `#ff5a1f` ou `#55db9c` (qualquer caixa) em `src/`, `public/`, `scripts/` nem no `dist/`.
- `--c-deep` só em `#contact` e no rodapé.
- Tipografia em dupla: `.t-mao` (Instrument Serif itálico) e `.t-ia` (Archivo 900) — os nomes das classes ficam, só deixam de significar "lado".
- Texto que se lê entra uma vez e fica parado; todo movimento respeita `prefers-reduced-motion`; o site inteiro funciona sem JS.
- Nunca exibir texto provisório ou inventado. `asked` vazio = bloco 1 não aparece.
- Nenhum número no site sem origem em `kit/evidencias/` ou no repositório.
- Commits em português, sem `Co-Authored-By` nem atribuição ao Claude.
- Lighthouse: performance ≥ 0,90 desktop e ≥ 0,85 celular, LCP < 2.500 ms no celular, acessibilidade ≥ 0,90; console limpo.
- Comandos: `npm run build`, `npm test` (unit), `npm run test:dist` (precisa de build), `npx playwright test <arquivo>` (sobe o preview sozinho).

## Review Focus

- `asked` ausente num projeto de IA: a tela mostra só os blocos 2 e 3, sem cartão vazio nem rótulo órfão — teste na Task 2.
- Página sem JS: os 7 projetos, a paginação e os botões da capa funcionam só com âncoras — teste na Task 2 (`nojs.spec.ts`) e na Task 3.
- Celular de 320 px: "Lucas Cruz" gigante e os títulos em dupla dos projetos não criam rolagem horizontal — teste na Task 3 (`responsive.spec.ts`).
- Página `/en/`: nenhum rótulo novo em português (blocos, "sem IA", botões da capa, rodapé da capa) — teste na Task 2 e na Task 3.
- Movimento reduzido ou sem WebGL: globo estático roxo visível na capa e moldura pontilhada em CSS em cada projeto — teste na Task 5 (`motion.spec.ts`).

---

### Task 1: Tokens P02 e teste de contraste

**Files:**
- Modify: `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/Base.astro:28`
- Test: `tests/unit/contrast.test.ts`

**Interfaces:**
- Produces: os 10 tokens da seção Global Constraints em `:root`; no `@theme`, `--color-bg/deep/card/text/muted/line/brand/brand-text/action/on-action` apontando para eles. Os tokens antigos (`--c-mao`, `--c-ia`, `--c-ink`, `--c-paper`, `--c-ok`) **continuam** até a Task 6, para o build não quebrar entre tarefas.

- [ ] **Step 1: Reescrever `tests/unit/contrast.test.ts`** com os pares da spec §7:

```ts
expect(contrastRatio('#f2f0ff', '#0b0a10')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#a78bfa', '#0b0a10')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#0b0a10', '#c6ff00')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#7c3aed', '#0b0a10')).toBeGreaterThanOrEqual(3); // só títulos ≥ 48 px
expect(contrastRatio('#7c3aed', '#0b0a10')).toBeLessThan(4.5); // por isso nunca em texto pequeno
expect(contrastRatio('#a09cb0', '#0b0a10')).toBeGreaterThanOrEqual(4.5);
expect(contrastRatio('#f2f0ff', '#17141f')).toBeGreaterThanOrEqual(4.5);
```
Mais um teste que lê `src/styles/tokens.css` e confere que cada um dos 10 tokens tem exatamente o valor da tabela (regex `--c-bg:\s*#0b0a10`, etc.).

- [ ] **Step 2:** `npm test -- tests/unit/contrast.test.ts` → FAIL (tokens ausentes).
- [ ] **Step 3:** Adicionar os tokens em `tokens.css` e no `@theme`; em `global.css`: `body { background: var(--c-bg); color: var(--c-text) }`, `html { color-scheme: dark }`, `--accent` padrão `var(--c-brand-text)` (anel de foco). `Base.astro`: `theme-color` `#0b0a10`.
- [ ] **Step 4:** `npm test` → PASS; `npm run build` passa.
- [ ] **Step 5:** Commit `feat(estilo): tokens da paleta P02 e teste de contraste`.

---

### Task 2: Quatro telas e tela de projeto unificada

**Files:**
- Modify: `src/lib/i18n.ts`, `src/lib/schema.ts`, `src/content/site.yaml`, `src/content/projects/*.yaml` (stack com as IAs), `src/components/Home.astro`, `src/components/ProjectScreen.astro`, `src/components/StatusBadge.astro`, `src/components/Section.astro`, `src/components/Hero.astro` (só os dois `href` dos rótulos → `#projects`; o resto da capa é a Task 3), `src/components/islands/GlobeScene.tsx` (paradas), `src/scripts/globe.ts`, `src/scripts/critters.ts` (`STAGES`), `src/styles/print.css`
- Delete: `src/components/Living.astro`, `src/components/Fundamentals.astro`, `src/scripts/type-code.ts`, `src/scripts/tilt.ts`
- Test: `tests/unit/i18n.test.ts`, `tests/unit/schema.test.ts`, `tests/unit/content.test.ts`, `tests/dist/sections.test.ts`, `tests/dist/projects.test.ts`, `tests/e2e/nojs.spec.ts`, `tests/e2e/navigation.spec.ts`, `tests/e2e/keyboard.spec.ts`, `tests/e2e/lang.spec.ts`, `tests/e2e/critters.spec.ts`, `tests/e2e/motion.spec.ts` (só remover/ajustar o que cita `#living`, `#ai`, `#fundamentals`, snippet e cards)

**Interfaces:**
- Produces:
  - `SECTION_IDS = ['projects', 'workflow', 'contact'] as const`.
  - Schema projeto `side: 'ia'` ganha `asked: l10n.optional()`. `lastChange` continua opcional (fica sem uso; ver decisões).
  - Schema site: remove `ui.legend`, `ui.codeBy`, `ui.nextCard`; adiciona `ui.blocks: { asked: l10n, aiDid: l10n, iDecided: l10n }` e `ui.noAi: l10n`. (`heroAlt`/`heroLabels` saem na Task 3.)
  - `Section` prop `tone: 'base' | 'deep'` (substitui `'mao' | 'ia' | 'split' | 'ink'`); `[data-tone='deep']` em `global.css` = fundo `--c-deep`. `#workflow` usa `base`, `#contact` usa `deep`.
  - `ProjectScreen` props `{ id: string; p: Project; lang: Lang; index: number; total: number; next: { href: string; label: string } }`; raiz `<article id="p-{id}" class="project-screen" data-project-screen>`. Dentro: `[data-counter]` `"NN / TT"`, `ul.stack[translate=no]` (stack, IAs incluídas), título em dupla, `StatusBadge`, `[data-media-frame]`, `[data-block=asked|aiDid|iDecided]`, `a[data-next]`.
  - Ordem final do `#projects`: por `order` (hoje: banco-java, calculadoras, arapuca, easyfood, analitic-blitz, nfe-hub, renovacao-apolices). "próximo" do último → `#workflow`, rótulo = título da tela 03.

- [ ] **Step 1: Testes que falham.**
  - `i18n.test.ts`: `SECTION_IDS` = `['projects','workflow','contact']`; `switchHref('/en/', 'projects', 'pt')` = `'/#projects'`; `switchHref('/en/', 'ai', 'pt')` = `'/'`.
  - `schema.test.ts`: fixture do site sem `legend/codeBy/nextCard`, com `blocks` e `noAi`; projeto `ia` aceita `asked` ausente; rejeita `asked: { pt: '', en: 'x' }` e `asked: { pt: '  ', en: 'x' }`.
  - `sections.test.ts`: `ids($('main > section'))` = `['top','projects','workflow','contact']`; nav `['#projects','#workflow','#contact']` com rótulos `Projetos / Como eu uso IA / Contato` (EN `Projects / How I use AI / Contact`); remove os testes da tela 04 e do `ai-intro`.
  - `projects.test.ts`: `ids($('#projects article[data-project-screen]'))` = todos os projetos por `order`; contador `NN / 07`; `data-next` encadeia e o último vai a `#workflow`; para `side: ia`: `[data-block=aiDid]` contém `aiDid`, `[data-block=iDecided]` contém `iDecided` e `iDecidedLabel ?? ui.blocks.iDecided`; **se `asked` ausente, `[data-block=asked]` tem length 0**; se presente, contém o texto; para `side: fund`: `[data-block=asked]` contém `ui.noAi[lang]`, `[data-block=aiDid]` é `"—"`, `[data-block=iDecided]` contém `proves`; nenhum `[data-block]` tem texto vazio ou casando `/TODO|TBD|lorem|placeholder|rascunho|\[\s*\]/i`; cada projeto continua com `[data-media-frame] figure.media` (length 1), mídias, evidências, links, status e `updated` como hoje; nenhum `[data-living-tag]`, `#living`, `#ai` ou `#fundamentals` no HTML. Rótulos dos blocos aparecem em EN na página EN.
  - `nojs.spec.ts`: "as três telas" (`SECTION_IDS`) com h2; troca o teste das etiquetas por: cada `a[data-next]` leva a um alvo visível.
  - `navigation.spec.ts`, `lang.spec.ts`, `keyboard.spec.ts`, `critters.spec.ts`, `motion.spec.ts`: trocar `#living`/`#ai`/`#fundamentals`/`[data-ai-screen]` pelos novos ids; apagar os testes do snippet digitado, dos cards inclinados e das etiquetas do globo.
- [ ] **Step 2:** `npm test` e `npm run build && npm run test:dist` → FAIL nos pontos acima.
- [ ] **Step 3: Conteúdo.** `site.yaml`:
  - `sections`: `projects { kicker: '02 · Projetos' / '02 · Projects', title: Projetos / Projects }`, `workflow { kicker: '03 · Como eu uso IA' / '03 · How I use AI', title: mantém }`, `contact { kicker: '04 · Contato' / '04 · Contact', title: mantém }`.
  - `nav`: projects, workflow, contact.
  - `ui.blocks`: `O que eu pedi à IA` / `What I asked the AI`; `O que a IA fez` / `What the AI did`; `O que eu decidi` / `What I decided`. `ui.noAi`: `Nada. Escrito sem IA, para aprender a base.` / `Nothing. Written without AI, to learn the basics.`
  - Stack: acrescentar ao fim do `stack` só as IAs que o próprio `aiDid`/`iDecided` cita: arapuca `Claude, Claude Code`; analitic-blitz, easyfood, nfe-hub `Claude`; renovacao-apolices `Claude, ChatGPT`. Nenhum projeto ganha `asked`.
- [ ] **Step 4: Componentes.** `Home.astro`: Hero, `<Section id="projects" tone="base" heading={false}>` com `h2#projects-title.eyebrow` (`kicker`) e um `ProjectScreen` por projeto, Workflow, Contact. `ProjectScreen`: layout do esboço `R10-P02-projeto.png` — à esquerda `problem` como contexto (eyebrow-like, `--c-muted`), título em dupla (primeira palavra `.t-mao`, resto `.t-ia`; título de uma palavra fica todo em `.t-ia`), chips (pílula com borda `--c-line`) com `StatusBadge` primeiro; à direita a moldura pontilhada `--c-brand`; embaixo três cartões `--c-card` (raio 16–20 px) com rótulo `.eyebrow` em `--c-brand-text`, exceto o de "O que eu decidi", em `--c-action` como no esboço (é o único rótulo neon; se a revisão de paleta da Task 6 barrar, vira `--c-text`); depois uma linha com evidências (`ui.result`), `ProjectLinks`, `details` do papel, terminal e próximos passos, e as mídias extras; rodapé com `a[data-next]`. Sem `asked` num projeto de IA, a grade fica com 2 cartões. `StatusBadge`: `concluido` = fundo `--c-action`, texto `--c-on-action`; os outros = contorno `--c-brand-text`, texto `--c-brand-text`; remove o verde.
  - `GlobeScene.tsx`: paradas = `hero` + uma `frame:<id>` por `[data-project-screen]`; apagar etiquetas (`Tag`, `tags`, pausa por hover/foco nelas). `globe.ts` e o `IntersectionObserver` da cena observam `#top, #projects`. `critters.ts`: `STAGES = '#top, [data-project-screen], #workflow, #contact'`. `print.css`: trocar seletores mortos.
  - Fundo único: telas sem fundo próprio (o `body` pinta `--c-bg`), então apagar de `Home.astro`/`Hero.astro` os `::before` que desciam o fundo para baixo do canvas, menos onde a Task 3 ainda precisar.
- [ ] **Step 5:** `npm test`, `npm run build && npm run test:dist`, `npx playwright test` → PASS.
- [ ] **Step 6:** Commit `feat: uma área de projetos com os blocos pedido, IA e decisão`.

---

### Task 3: Capa sem foto e cabeçalho P02

**Files:**
- Modify: `src/components/Hero.astro`, `src/components/Header.astro`, `src/components/LangSwitch.astro`, `src/components/Halftone.astro`, `src/lib/halftone.ts`, `src/components/GlobeStatic.astro` (só cor por `currentColor`, se preciso), `src/lib/schema.ts`, `src/content/site.yaml`, `scripts/prepare-media.sh`, `scripts/og-image.mjs`, `public/og.png` (regenerado)
- Delete: `src/assets/dupla/`
- Test: `tests/dist/hero.test.ts`, `tests/unit/media.test.ts`, `tests/unit/content.test.ts`, `tests/e2e/responsive.spec.ts`

**Interfaces:**
- Consumes: tokens da Task 1; `#projects` e `#contact` da Task 2.
- Produces: schema site sem `heroAlt` e `heroLabels`; com `concept: { lead: l10n, em: l10n, tail: l10n }`, `heroFoot: z.array(l10n).length(3)`, `ui.seeProjects: l10n`. Conteúdo:
  - `concept`: PT `Engenharia de software. Em cada projeto:` · `o que eu pedi à IA` · `, o que ela fez e o que eu decidi.`; EN `Software engineering. In every project:` · `what I asked the AI` · `, what it did and what I decided.`
  - `heroFoot`: `Java · Python · SQL` (igual nas duas), `Claude · GPT · Gemini · Copilot` (igual), `Em busca de estágio` / `Looking for an internship`.
  - `ui.seeProjects`: `Ver projetos` / `See projects`. O botão "Contato" usa o rótulo do item `contact` do `nav`.

- [ ] **Step 1: Testes que falham.** `hero.test.ts`: zero `img`/`picture` em `[data-hero]` e zero `fetchpriority`; `h1` com `span.t-mao` "Lucas" e `span.t-ia` "Cruz"; `[data-hero] p` contém `concept.lead + em + tail` (texto corrido) e `em` está num `<em>`; `a[href=#projects]` com `ui.seeProjects` e `a[href=#contact]` com o rótulo do nav; os três `heroFoot`; `[data-halftone]` length 2 (uma faixa de cada lado); `#globe-stage` vazio como hoje; o teste do `halftone.svg` passa a exigir fill `#7c3aed` e raio máximo `< 14 * 0.5` (pontos não se fundem). `media.test.ts`: tirar `src/assets/dupla` e afirmar que a pasta não existe. `content.test.ts`: trocar `heroLabels` pelos campos novos. `responsive.spec.ts`: a 320 px, sem rolagem horizontal, `h1` inteiro dentro da largura; apagar "a dupla fica lado a lado"; o print de regressão da capa, se houver baseline, é regravado.
- [ ] **Step 2:** `npm test`, build, `test:dist` → FAIL.
- [ ] **Step 3: Capa (esboço `R10-P02-capa.png`).** Sem `Picture` nem imports de `dupla`. Camadas: duas faixas `Halftone` nas laterais (a da esquerda espelhada, pontos maiores na borda de fora), `GlobeStatic` centralizado atrás do nome com `color: var(--c-brand)` e `opacity: 0.55`, `h1` centralizado gigante (os dois spans em `--c-text`), parágrafo do conceito (`em` em `--c-brand-text`, sem itálico extra além do `<em>` se a fonte não tiver; usar `font-style: normal` se o Inter itálico não for servido), botões (primário: fundo `--c-action`, texto `--c-on-action`; contorno: borda `--c-text`), linha de rodapé com os três `heroFoot` em `--c-muted`, `.eyebrow`. Halo: `text-shadow` com `--c-bg` no `h1` e no parágrafo. Selo "portfólio vivo" com ponto `--c-action`. Entrada do nome ("Lucas" de um lado, "Cruz" do outro) continua; a das fotos sai. Celular: nome em duas linhas, faixas de retícula mais estreitas ou só no topo/fundo — decidir com `design-taste-frontend`, sem rolagem horizontal.
  - `halftone.ts`: cor `#7c3aed`; `R_FULL` vira raio máximo que não funde (`S * 0.45`). `Halftone.astro` aceita `side: 'left' | 'right'` e espelha com `scale: -1 1` na esquerda.
  - Cabeçalho (todos os esboços): fundo `--c-bg` (em `[data-tone='deep']`, `--c-deep`), nome em `--c-text`, pílulas com borda `--c-line` e texto `--c-text` (hover: borda `--c-brand-text`), PT/EN com fundo `--c-action` e texto `--c-on-action`. `header-tone.ts` continua (tons `base`/`deep`).
  - Apagar `src/assets/dupla/`, as linhas de `dupla` do `prepare-media.sh`. `og-image.mjs`: 1200×630, fundo `#0B0A10`, "Lucas" em serifa itálica e "Cruz" em sans pesada, `#F2F0FF`, com uma faixa de pontos `#7C3AED`; sem `dupla`. Rodar `node scripts/og-image.mjs` e commitar o PNG.
- [ ] **Step 4:** `npm test`, build, `test:dist`, `npx playwright test tests/e2e/responsive.spec.ts tests/e2e/csp.spec.ts` → PASS.
- [ ] **Step 5:** Commit `feat(capa): capa sem foto na paleta P02`.

---

### Task 4: Como eu uso IA, contato, rodapé e páginas legais em P02

**Files:**
- Modify: `src/components/Workflow.astro`, `src/components/Comparison.astro`, `src/components/Ticks.astro` (se usar cor), `src/components/Contact.astro`, `src/components/Email.astro` (se usar cor), `src/components/Footer.astro`, `src/components/ProjectLinks.astro`, `src/components/ProjectMedia.astro`, `src/components/Evidence.astro`, `src/components/Terminal.astro`, `src/layouts/Legal.astro`, `src/content/site.yaml` (`about`)
- Test: `tests/dist/sections.test.ts`, `tests/e2e/a11y.spec.ts` (sem mudança, tem que passar)

**Interfaces:**
- Consumes: tokens (Task 1), `tone: 'base' | 'deep'` (Task 2).

- [ ] **Step 1: Teste que falha.** `sections.test.ts`: `#contact` tem `data-tone="deep"`; título `span.t-mao` "Vamos"/"Let's" e `span.t-ia` "conversar."/"talk."; `about` = texto exato da spec §5 (PT e EN); botões na ordem LinkedIn, GitHub, E-mail com classes `btn primary` (LinkedIn) e `btn outline-brand` (GitHub); e-mail contorno.
- [ ] **Step 2:** build + `test:dist` → FAIL.
- [ ] **Step 3:** `about` no `site.yaml` com o texto da spec §5 (sem a frase da MAPFRE). `Contact.astro` (esboço `R10-P02-contato.png`): título à esquerda, "Estudando agora" à direita com linhas `--c-line`, botões: LinkedIn `--c-action`, GitHub contorno `--c-brand-text` com texto `--c-brand-text`, E-mail contorno `--c-text`; CV continua como link. Títulos em dupla (`Title.astro`): `.t-mao` em `--c-brand` em todas as telas (≥ 48 px), `.t-ia` em `--c-text`. `Workflow.astro`: fundo `base`, linhas `--c-line`, a faixa `.dusk` vai de transparente a `--c-deep`. `Comparison.astro`: cartões `--c-card`, nome da IA em `--c-brand-text`, botões de alternar como pílulas de contorno (ativo: borda `--c-text`). Rodapé `--c-deep`, texto `--c-muted`. Componentes de mídia, evidência, links e terminal: trocar cada `--c-ink/--c-paper/--c-mao/--c-ia` pelo token P02 de mesmo papel (fundo escuro = `--c-card`, texto = `--c-text`, destaque pequeno = `--c-brand-text`, controle ativo = `--c-action`). Páginas legais: fundo `--c-bg`, texto `--c-text`, links `--c-brand-text`.
- [ ] **Step 4:** build, `test:dist`, `npx playwright test tests/e2e/a11y.spec.ts tests/e2e/video.spec.ts` → PASS.
- [ ] **Step 5:** Commit `feat(estilo): como eu uso IA, contato e rodapé na paleta P02`.

---

### Task 5: Globo e bichinhos nas cores P02

**Files:**
- Modify: `src/components/islands/GlobeScene.tsx` (cor do ponto), `src/components/Home.astro` (cores da camada `.critters`), `src/scripts/critters.ts` (`INKS` em todas as telas)
- Test: `tests/e2e/critters.spec.ts`, `tests/e2e/motion.spec.ts`

**Interfaces:**
- Consumes: paradas `hero` + `frame:<id>` (Task 2).

- [ ] **Step 1: Testes que falham.** `critters.spec.ts`: todo `[data-critter]` tem `data-ink` em `action | brand-text | text` e a cor computada é `rgb(198, 255, 0)`, `rgb(167, 139, 250)` ou `rgb(242, 240, 255)`; nenhum com `rgb(124, 58, 237)`; na capa, no máximo 3 visíveis. `motion.spec.ts`: com movimento reduzido, `[data-hero] [data-globe-static]` visível com `color` `rgb(124, 58, 237)`; cada `[data-media-frame]` tem borda `dotted` na cor `--c-brand` (sem JS ou sem WebGL); com a cena viva, `data-globe-state` passa por `hero` e `frame:<id>` ao rolar.
- [ ] **Step 2:** `npx playwright test tests/e2e/critters.spec.ts tests/e2e/motion.spec.ts` → FAIL.
- [ ] **Step 3:** shader: `gl_FragColor = vec4(0.486, 0.227, 0.929, vAlpha)` (`#7c3aed`), e na parada `hero` o alfa multiplicado por `0.55` (uniforme `uAlpha` interpolado entre paradas: 0,55 no globo, 1 na moldura). `critters.ts`: `INKS = ['action', 'brand-text', 'text']` aplicado em todas as telas (não só `#contact`). `Home.astro`: `[data-ink='action'] { color: var(--c-action) }` etc., anel de foco na mesma cor.
- [ ] **Step 4:** os dois specs → PASS; `animate`/`review-animations` sobre a mudança de alfa do globo.
- [ ] **Step 5:** Commit `feat(movimento): globo e bichinhos nas cores P02`.

---

### Task 6: Limpeza da paleta antiga, teste de paleta e portão final

**Files:**
- Modify: `src/styles/tokens.css`, `src/styles/global.css` (`@theme`), `public/favicon.svg`, `docs/CONFORMIDADE.md`, `docs/superpowers/specs/2026-11-24-portfolio-redesign-visual-design.md` (uma linha no cabeçalho: "Alterada por `2026-12-03-portfolio-p02-unificado.md`"), qualquer arquivo que ainda use os tokens antigos
- Create: `tests/dist/palette.test.ts`

- [ ] **Step 1: Teste que falha.** `palette.test.ts`: percorre `dist/` recursivamente e, em todo `.html`, `.css`, `.svg` e `.js`, nenhum casamento de `/#(ffc83d|ff5a1f|55db9c)\b/i`; o mesmo em `public/favicon.svg`; e nenhum `--c-mao|--c-ia|--c-ink|--c-paper|--c-ok` em `src/` (ler os arquivos com `fs`).
- [ ] **Step 2:** build + `npx vitest run --project dist tests/dist/palette.test.ts` → FAIL (tokens antigos e favicon).
- [ ] **Step 3:** apagar os tokens antigos e seus `--color-*` no `@theme`; resolver cada uso restante pelo papel; favicon: quadrado `#0b0a10` com dois blocos `#7c3aed` e `#c6ff00`. `CONFORMIDADE.md` §4: o item de contraste passa a citar a paleta P02 e `tests/unit/contrast.test.ts`; o item de `alt` deixa de citar as fotos da dupla; a pendência das etiquetas do globo sai (as etiquetas não existem mais).
- [ ] **Step 4: Portão.** `npm test`, `npm run build && npm run test:dist`, `npx playwright test` → tudo verde. Depois, no navegador (Chrome DevTools MCP) em `/` e `/en/`, desktop e celular: console limpo; comparar capa, um projeto e contato com os esboços; Lighthouse (`npx lhci autorun` e `--config=lighthouserc.desktop.cjs`) dentro das metas; skills `web-design-guidelines` e `review-animations`; `/ponytail-debt`.
- [ ] **Step 5:** Commit `chore: remove a paleta antiga e trava a P02 com teste`.

---

## Decisões do construtor (para o Lucas conferir)

- **Tela "Fundamentos" e o código digitado (`ideiaV1.py`) saem**: a spec lista só 4 telas. `src/content/snippets/calculadora-ideiaV1.py` fica no repositório, sem uso, caso você queira o trecho de volta dentro da tela das Calculadoras.
- **`lastChange`** fica no esquema e nas fichas, sem uso (servia só às etiquetas do globo, que saem).
- **Contexto da tela de projeto**: o esboço mostra "EXPOTECH 2026.2 · EQUIPE DE 5 · LIDEREI", mas não há campo com isso; o contexto usa o `problem` que já existe. Evidências, links, papel na equipe, terminal e próximos passos continuam, numa faixa abaixo dos três blocos.
- **IAs nos chips** vêm só do que `aiDid`/`iDecided` já dizem (Claude, Claude Code, ChatGPT).
- **Texto `about`**: vale o da spec de 03/12 (sem a frase da MAPFRE que entrou no PR #6).
- **Rótulo "O que eu decidi" em neon**, como no esboço; se a revisão de paleta achar que fere "neon só no clicável", vira `--c-text`.

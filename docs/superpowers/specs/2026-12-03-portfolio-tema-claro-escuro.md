# Portfólio — Modo claro e modo escuro

**Data:** 03/12/2026 · **Status:** aprovado pelo Lucas
**Aplica-se depois de** `2026-12-03-portfolio-t1-radar.md`. O **modo escuro é exatamente a T1** daquele briefing. Este documento acrescenta o **modo claro** e o botão de alternância. Conteúdo, telas, radar, fonte monoespaçada e bichinhos continuam iguais nos dois modos; **só as cores mudam**.
**Referências:** `docs/tema-claro/` (`R14-claro-prancha.png`, `R14-escuro-x-claro.png`, `R14-amarelos.png`).

## 1. Paleta do modo claro

| Papel | Escuro (T1) | Claro |
|---|---|---|
| Fundo | `#040A06` | `#FFFFFF` |
| Fundo profundo (contato, rodapé) | `#020503` | `#F2F2F2` |
| Cartões | `#0B1A10` | `#EFEFEF` |
| Texto | `#D6FFE3` | `#0B0D14` |
| Texto secundário | `#7FA88C` | `#4A4F63` |
| Linha | `#173A24` | `#D6D6DC` |
| Identidade (radar, globo, retícula, moldura, títulos grandes) | `#1FBF5B` | `#141A3E` (marinho) |
| Identidade em texto (rótulos, destaques, links, bichinhos) | `#5CFF9E` | `#141A3E` |
| Ação (botões, PT/EN, selo concluído, ponto "vivo") | `#39FF88` | `#F6C760` (amarelo manteiga) |
| Texto sobre ação | `#04120A` | `#0B0D14` |

**Regras do modo claro:**
- **O amarelo nunca é usado como cor de texto nem de linha fina sobre o branco**, porque o contraste fica baixo demais. Ele aparece só como **preenchimento** de botão, selo, ponto e bichinho.
- Onde o modo escuro usa cor de ação num rótulo (o "O que eu decidi"), o claro usa marinho com sublinhado amarelo de 3 px.
- Radar mais discreto: anéis com opacidade de cerca de 0,18, eixos de cerca de 0,12 e feixe de cerca de 0,3.

## 2. Implementação

- **Tokens:** todas as cores viram variáveis CSS (`--bg`, `--ink`, `--a1`, `--act`, …). O tema escuro fica em `:root` e o claro em `:root[data-theme="light"]`. Nenhum componente pode ter cor fixa no código; os testes devem pegar isso.
- **Tema inicial:**
  1. a escolha salva no `localStorage` (`theme`), se houver;
  2. senão, `prefers-color-scheme` do sistema;
  3. senão, escuro.
- **Sem "piscar" ao carregar:** um script mínimo no `<head>` define o `data-theme` antes de a página pintar. Ele entra no mecanismo de hashes de CSP que já existe (Task 1 do redesign). Nada de `unsafe-inline`. O `localStorage` fica dentro de `try/catch`.
- **Botão de alternância:** fica na navegação, ao lado do PT/EN (ver esboço).
  - É um `<button>` com `aria-pressed` e rótulo acessível ("Modo claro" / "Light mode").
  - Funciona por teclado e tem foco visível.
  - A troca é instantânea, sem animação de cor longa. Com `prefers-reduced-motion`, nenhuma transição.
- **Sem JavaScript:** o site segue o `prefers-color-scheme` via `@media`, e o botão fica oculto.
- **Cena 3D (globo):** lê as cores das variáveis CSS e atualiza ao trocar o tema, sem recarregar.
- **`og.png`:** continua no modo escuro.
- **Página de impressão / PDF:** sempre no modo claro.

## 3. Testes

- **Contraste** (`contrastRatio`) no modo claro:
  - `#0B0D14` / `#FFFFFF` ≥ 4,5;
  - `#4A4F63` / `#FFFFFF` ≥ 4,5;
  - `#141A3E` / `#FFFFFF` ≥ 4,5;
  - `#0B0D14` / `#F6C760` ≥ 4,5;
  - `#0B0D14` / `#EFEFEF` ≥ 4,5.
- **Teste que documenta a regra:** `#F6C760` / `#FFFFFF` < 3, ou seja, amarelo nunca como texto.
- **e2e:**
  - Com `colorScheme: 'light'` sem escolha salva, `html[data-theme="light"]`.
  - O clique no botão alterna o tema, persiste depois de recarregar e muda `aria-pressed`.
  - Não há "piscar": a primeira pintura já está no tema certo; verificar o `data-theme` antes do `DOMContentLoaded`.
  - Sem JS, o tema segue o `prefers-color-scheme`.
  - `csp.spec.ts` continua sem violações nos dois temas.
- **Sem cor fixa:** nenhum hex de cor fora de `tokens.css` no CSS dos componentes.

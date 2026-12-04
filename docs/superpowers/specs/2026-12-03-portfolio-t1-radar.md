# Portfólio — Paleta T1 "Radar fósforo" (substitui a P02)

**Data:** 03/12/2026 · **Status:** aprovado pelo Lucas
**Aplica-se depois de** `2026-12-03-portfolio-p02-unificado.md`. O conteúdo daquele briefing continua todo valendo: sem fotos, 4 telas, blocos "pedi / a IA fez / decidi" e o texto de contato. **Este briefing muda só as cores, acrescenta o radar na capa e a fonte monoespaçada na interface.**
**Referências:** `docs/redesign-t1/` (`R13-T1-capa.png`, `R13-T1-projeto.png`, `R13-T1-contato.png`, `R13-T1-cores.png`). São esboços estáticos: valem composição e tom, não medidas exatas.

## 1. Paleta T1 (substitui a seção 2 do briefing P02)

| Papel | Cor | Uso |
|---|---|---|
| Fundo | `#040A06` | todas as telas |
| Fundo profundo | `#020503` | só contato e rodapé |
| Cartões | `#0B1A10` | blocos da tela de projeto |
| Texto | `#D6FFE3` | todo texto corrido e títulos |
| Texto secundário | `#7FA88C` | rótulos, legendas, rodapé |
| Linha | `#173A24` | bordas de pílulas e divisórias |
| Identidade | `#1FBF5B` | radar, globo, retícula, moldura pontilhada, títulos grandes (≥ 48 px) |
| Identidade em texto | `#5CFF9E` | rótulos pequenos, destaques de texto ("o que eu pedi à IA"), botão secundário, links, bichinhos |
| Ação | `#39FF88` | **só** o que é clicável ou "vivo": botões primários, PT/EN, selo "concluído", ponto do "portfólio vivo" |
| Texto sobre ação | `#04120A` | texto dentro dos botões |

**Regras:**
- Os três verdes têm funções separadas e não se trocam. O mais escuro (`#1FBF5B`) nunca é usado como botão. O mais vivo (`#39FF88`) nunca é usado em pontos decorativos.
- Texto corrido sempre em `#D6FFE3`, nunca em verde de identidade.
- **Remover todas as cores da P02** (`#7C3AED`, `#A78BFA`, `#C6FF00`, `#0B0A10`, `#17141F`, `#F2F0FF`, `#A09CB0`, `#2A2635`, `#060509`), inclusive da `og.png` e dos testes.
- **Status**: `concluído` com fundo `#39FF88` e texto `#04120A`; `em evolução` e `em desenvolvimento` com contorno `#5CFF9E`.

## 2. Radar na capa (novo)

- **Elemento**: atrás do globo, centralizado nele, com quatro anéis concêntricos em `#1FBF5B` (opacidade ~0,35), eixo em cruz (1 px, opacidade ~0,25) e um **feixe de varredura** (`conic-gradient` de transparente para `#1FBF5B`).
- **Globo**: opacidade ~0,4 para não brigar com o radar e o nome.
- **Movimento**: o feixe gira 360° em cerca de 8 s, linear e contínuo.
  - Com `prefers-reduced-motion`, o feixe fica parado num ângulo fixo (~35°).
  - Pausa quando a capa sai da tela.
- **Implementação**: só CSS, no arquivo de estilos. Nada de `style=""` no HTML nem de script embutido, por causa da CSP. O radar fica `aria-hidden="true"`.
- O radar existe **só na capa**.

## 3. Fonte monoespaçada na interface (novo)

- **Fonte**: usar a **DM Mono**, que já está em `public/fonts/dm-mono-latin.woff2`. Não acrescentar fonte nova.
- **Onde entra**: tudo que é "moldura de sistema":
  - itens do menu;
  - rótulos de seção ("02 · PROJETOS");
  - selo "portfólio vivo";
  - linha de rodapé da capa;
  - contexto do projeto ("EXPOTECH 2026.2 · …");
  - chips de stack e status;
  - rótulos dos blocos ("O QUE A IA FEZ");
  - paginação;
  - "Estudando agora" e seus rótulos;
  - rodapé.
- **Onde não entra**: o nome, os títulos (dupla Instrument Serif + Archivo), os parágrafos, os botões e o texto `about`.
- **Tracking**: cerca de 0,04em nos rótulos em maiúsculas.

## 4. Bichinhos

- Cores: `#5CFF9E` ou `#D6FFE3`; no contato, também `#39FF88`.
- No resto, as regras continuam como estavam.

## 5. Testes que mudam

- **Teste de paleta**: nenhuma cor da P02 nem das paletas antigas (`#FFC83D`, `#FF5A1F`, `#55db9c`) no CSS gerado.
- **Contraste** (`contrastRatio`):
  - `#D6FFE3` / `#040A06` ≥ 4,5;
  - `#5CFF9E` / `#040A06` ≥ 4,5;
  - `#04120A` / `#39FF88` ≥ 4,5;
  - `#7FA88C` / `#040A06` ≥ 4,5;
  - `#1FBF5B` / `#040A06` ≥ 3.
- **Radar**:
  - existe na capa com `aria-hidden="true"`;
  - tem animação em CSS;
  - com `reducedMotion: 'reduce'`, a animação está desligada (`animation-name: none` ou `animation-play-state: paused`);
  - `csp.spec.ts` continua sem violações.
- **Fonte**: os rótulos do menu e das seções usam `DM Mono` (`getComputedStyle`), e nenhuma URL de fonte externa.

# Portfólio — Paleta P02, sem foto e áreas unificadas

**Data:** 03/12/2026 · **Status:** aprovado pelo Lucas
**Altera** `docs/superpowers/specs/2026-11-24-portfolio-redesign-visual-design.md`. Todo o resto continua valendo: tipografia em dupla, globo, retícula, bichinhos, movimento, CSP com hashes, metas de Lighthouse, i18n e segurança.
**Referências visuais:** `docs/redesign-p02/` (`R10-P02-capa.png`, `R10-P02-projeto.png`, `R10-P02-contato.png`, `R10-P02-cores.png`). São esboços estáticos: valem a composição e o tom, não as medidas exatas.

## 1. Por quê

- **Uma área só, em vez de "à mão × com IA".** O Lucas quer mostrar, em cada projeto, como gerenciou a IA: o que pediu, o que ela fez e o que ele decidiu. Isso conta melhor a história do que separar o site em dois lados.
- **Sem fotos.** O Lucas achou que a foto destoa de um portfólio de engenharia.
- **Nova paleta P02**: preto, roxo e verde neon.

## 2. Paleta P02 (substitui a seção 3.1 da spec)

| Papel | Cor | Uso |
|---|---|---|
| Fundo | `#0B0A10` | todas as telas |
| Fundo profundo | `#060509` | só contato e rodapé |
| Cartões | `#17141F` | blocos das telas de projeto |
| Texto | `#F2F0FF` | todo texto corrido e títulos |
| Texto secundário | `#A09CB0` | rótulos, legendas, rodapé |
| Linha | `#2A2635` | bordas de pílulas e divisórias |
| Identidade | `#7C3AED` | globo, retícula, moldura pontilhada, bichinhos e títulos grandes (≥ 48 px) |
| Identidade em texto | `#A78BFA` | rótulos pequenos, textos de botão secundário, links |
| Ação | `#C6FF00` | **só** o que é clicável ou "vivo": botões primários, PT/EN, selo de status, ponto do "portfólio vivo" |
| Texto sobre ação | `#0B0A10` | texto dentro de botões neon |

**Regras:**
- `#7C3AED` nunca em texto menor que 48 px, porque o contraste é de 3,5:1. Para texto pequeno, use `#A78BFA` (cerca de 7:1).
- O neon nunca vai em texto corrido nem sobre fundo claro.
- Uma só cor de ação. Botão secundário usa contorno em `#A78BFA` ou em `#F2F0FF`.
- **Sem amarelo e sem laranja** em nenhum lugar, inclusive nos testes, nos tokens e na imagem `og.png`.

**Status:** `concluído` usa fundo neon. `em evolução` e `em desenvolvimento` usam contorno `#A78BFA`. Assim, `#55db9c` sai da paleta.

## 3. Sem fotos

- **Remover as fotos** da capa e de qualquer outra tela. Apagar `src/assets/dupla/` se nada mais usar, e também o `heroAlt` do esquema e os testes que dependem dele.
- **Capa nova**, conforme `R10-P02-capa.png`:
  - Nome em dupla, centralizado e grande: "*Lucas*" em Instrument Serif itálico e "**Cruz**" em Archivo 900, os dois em `#F2F0FF`.
  - Globo de pontos `#7C3AED` atrás do nome, com opacidade de cerca de 0,55, para não brigar com o texto.
  - Duas faixas de retícula, uma em cada lateral.
  - Frase do conceito abaixo do nome: "Engenharia de software. Em cada projeto: *o que eu pedi à IA*, o que ela fez e o que eu decidi." O trecho em itálico vai em `#A78BFA`.
  - Botões "Ver projetos" (neon) e "Contato" (contorno).
  - Linha de rodapé da capa: `Java · Python · SQL` | `Claude · GPT · Gemini · Copilot` | `Em busca de estágio`.
  - Texto sobre o globo tem um halo da cor do fundo (`text-shadow`), para ficar legível.

## 4. Áreas unificadas

**Telas (substitui a seção 4 da spec):**

| # | Tela | id |
|---|---|---|
| 01 | Capa | `top` |
| 02 | Projetos: uma tela por projeto, todos juntos | `projects` |
| 03 | Como eu uso IA (método, comparação real, evolução) | `workflow` |
| 04 | Estudando agora + contato | `contact` |

**Navegação:** Projetos, Como eu uso IA, Contato.

**Decisão minha (Claude), para o Lucas conferir:** a antiga tela 02 ("Sempre em obra", com o globo e as etiquetas) deixa de ser uma tela própria.
- O status de cada projeto aparece no selo da própria tela do projeto.
- O globo fica na capa.
- As etiquetas de status somem.

O motivo é que, sem a divisão "à mão × IA", elas perdiam a função de separar os dois lados.

**Tela de projeto (`R10-P02-projeto.png`):**
- Contexto em cima, título em dupla tipográfica, selo de status e chips da stack, **incluindo as IAs usadas**. A mídia fica na moldura pontilhada.
- Três blocos embaixo, em cartões `#17141F`:
  1. **O que eu pedi à IA**: campo novo `asked`.
  2. **O que a IA fez**: campo existente `aiDid`.
  3. **O que eu decidi**: campo existente `iDecided`, com `iDecidedLabel` quando houver.
- Projetos feitos sem IA (Calculadoras e Banco em Java) usam o mesmo layout:
  - Bloco 1: "Nada. Escrito sem IA, para aprender a base." (texto fixo do `site.yaml`, PT/EN).
  - Bloco 2: "—".
  - Bloco 3: o campo `proves`.
  - A mensagem de "fundamentos feitos à mão" continua, só que dentro do formato único.
- Paginação "NN / total" e link "próximo". Ordem pelo campo `order`.

**Esquema:**
- `side` continua existindo, mas só para decidir se o projeto usa os blocos de IA ou o texto fixo de "sem IA". Não divide mais o site em seções.
- Novo campo `asked: l10n.optional()` nos projetos `side: ia`. **Enquanto estiver vazio, o bloco 1 não aparece** e a tela mostra só os blocos 2 e 3. Nunca exibir texto provisório ou inventado.
- **Os textos de `asked` vêm do Lucas.** O Claude vai rascunhar a partir do histórico das conversas, e o Lucas revisa antes de entrar.

## 5. Contato

- Fundo `#060509`.
- Título "*Vamos*" (`#7C3AED`) / "**conversar.**" (`#F2F0FF`).
- Texto `about` novo:
  - **PT:** Estou em transição de carreira para tecnologia. Curso Engenharia de Computação na UniFECAF, com formatura prevista para 2027, e busco um estágio em desenvolvimento para começar essa nova fase.
  - **EN:** I'm transitioning into a career in tech. I study Computer Engineering at UniFECAF, graduating in 2027, and I'm looking for a software development internship to start this new chapter.
- Botões: LinkedIn (neon), GitHub (contorno `#A78BFA`), E-mail (contorno `#F2F0FF`).

## 6. Bichinhos

- Mesmas regras de antes.
- Cores: `#C6FF00`, `#A78BFA` ou `#F2F0FF` (nunca `#7C3AED` em sprite pequeno sobre o preto).
- Sem a foto, a capa fica com no máximo 3 bichinhos.

## 7. Testes que mudam

- Os testes de capa, seções, projetos, sem JS, teclado, responsivo e impressão devem refletir as 4 telas e a ausência das fotos.
- **Teste novo de paleta:** nenhum `#FFC83D`, `#FF5A1F` ou `#55db9c` no CSS gerado.
- **Teste novo de contraste** (`contrastRatio`): `#F2F0FF` / `#0B0A10` ≥ 4,5; `#A78BFA` / `#0B0A10` ≥ 4,5; `#0B0A10` / `#C6FF00` ≥ 4,5; `#7C3AED` / `#0B0A10` ≥ 3 (só títulos grandes).
- **Teste novo:** nenhum bloco "O que eu pedi à IA" aparece vazio ou com texto provisório.

# Portfólio Lucas Cruz

Fonte da verdade: docs/superpowers/specs/2026-11-22-portfolio-design.md (aprovado). Para o visual, valem docs/superpowers/specs/2026-12-03-portfolio-t1-radar.md (paleta T1, radar e fonte mono) e docs/superpowers/specs/2026-12-03-portfolio-tema-claro-escuro.md (modo claro e botão de tema), que substituem as partes visuais das anteriores; o conteúdo de docs/superpowers/specs/2026-12-03-portfolio-p02-unificado.md continua valendo.
Obrigatório: docs/CONFORMIDADE.md. Precedência de skills: docs/GUIA-SKILLS.md.

## Ferramentas e precedência
- Visual: siga design-taste-frontend; refine com emil-design-eng.
- Toda animação: construir com animate, aprovar com review-animations; respeitar prefers-reduced-motion.
- Antes de declarar qualquer tela pronta: web-design-guidelines e Chrome DevTools MCP (console limpo, Lighthouse: performance >= 0,90 no desktop e >= 0,85 no celular, LCP < 2.500 ms no celular, acessibilidade >= 0,90).
- ui-ux-pro-max: só regras de UX. NÃO trocar paleta/estilo a partir dela.
- shadcn e 21st liberados, sempre reestilizados com os tokens.
- Ponytail: cortar código, nunca itens do design ou do CONFORMIDADE.md. Rodar /ponytail-debt antes de publicar.
- Caveman: só nas respostas do chat. Conteúdo do site, commits e docs em linguagem normal.
- Commits e PRs sem Co-Authored-By nem qualquer atribuição ao Claude.
- Nenhum número no site sem origem em kit/evidencias/ ou no repositório do projeto.

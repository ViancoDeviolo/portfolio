// Gera public/og.png (1200x630): o nome em dupla sobre o fundo escuro da T1, com uma faixa de retícula verde à direita.
// Rodar uma vez da raiz: node scripts/og-image.mjs
import sharp from 'sharp'; // dependência transitiva do Astro; não declarada de propósito

const W = 1200, H = 630, S = 14, COLS = 16;
// Mesma lógica de src/lib/halftone.ts: pontos crescem para a borda de fora e nunca se fundem (raio máximo 0,45 do passo).
let dots = '';
for (let i = 0; i < COLS; i++) {
  const r = (S * 0.45 * Math.sqrt((i + 1) / COLS)).toFixed(2);
  for (let y = (i % 2) * (S / 2); y < H; y += S) dots += `<circle cx="${W - (COLS - i) * S + S / 2}" cy="${y}" r="${r}"/>`;
}
// Fontes do sistema (as do site não estão instaladas): serifa itálica e sem serifa pesada bastam para a prévia.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#040A06"/>
  <g fill="#1FBF5B">${dots}</g>
  <text x="80" y="370" fill="#D6FFE3" font-size="150"><tspan font-family="Georgia, 'Times New Roman', serif" font-style="italic">Lucas</tspan><tspan dx="30" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900">Cruz</tspan></text>
</svg>`;
await sharp(Buffer.from(svg))
  .png({ palette: true, quality: 90, compressionLevel: 9 }) // sem metadados por padrão
  .toFile('public/og.png');

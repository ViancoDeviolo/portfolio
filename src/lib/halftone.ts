// Retícula da marca, gerada no build (src/pages/halftone.svg.ts): pontos roxos crescem da esquerda para a direita,
// sem se fundir. Grade de colunas desencontradas (meio passo).
// É servida como arquivo: as duas faixas laterais da capa usam a mesma imagem (a da esquerda espelhada).
const S = 14; // passo da grade, em unidades do viewBox
const N = 22; // colunas
const H = 2800; // alto o bastante para nunca faltar ponto
const R_MAX = S * 0.45; // abaixo de S/2: vizinhos da mesma coluna nunca se tocam
const BRAND = '#7c3aed'; // --c-brand: SVG usado como imagem não enxerga as variáveis CSS da página

export const halftoneSvg = (): string => {
  let defs = '';
  let body = '';
  for (let i = 0; i < N; i++) {
    const r = +(R_MAX * Math.sqrt((i + 1) / N)).toFixed(2);
    // Ladrilho de 3·S com 3 pontos: o ponto maior que a célula invade as vizinhas sem ser cortado.
    const dots = [-S / 2, S / 2, 1.5 * S].map((cy) => `<circle cx="${1.5 * S}" cy="${cy}" r="${r}"/>`).join('');
    defs += `<pattern id="h${i}" patternUnits="userSpaceOnUse" x="${(i - 1) * S}" y="${(i % 2) * (S / 2)}" width="${3 * S}" height="${S}">${dots}</pattern>`;
    body += `<rect x="${(i - 1) * S}" y="${-S}" width="${3 * S}" height="${H + 2 * S}" fill="url(#h${i})"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N * S} ${H}" width="${N * S}" height="${H}" fill="${BRAND}"><defs>${defs}</defs>${body}</svg>`;
};

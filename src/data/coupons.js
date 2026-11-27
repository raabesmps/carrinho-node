/**
 * Cupons disponíveis. Valores em centavos.
 * type: 'percent' (porcentagem do subtotal) | 'fixed' (valor fixo) | 'shipping' (frete grátis)
 */
export const COUPONS = Object.freeze([
  { code: 'DIO10', type: 'percent', value: 10, minCents: 5000, description: '10% de desconto em compras a partir de R$ 50' },
  { code: 'NODE20', type: 'fixed', value: 2000, minCents: 15000, description: 'R$ 20 de desconto em compras a partir de R$ 150' },
  { code: 'FRETEGRATIS', type: 'shipping', value: 0, minCents: 0, description: 'Frete grátis em qualquer compra' },
]);

/** Regras de frete. */
export const SHIPPING = Object.freeze({
  feeCents: 1990, // R$ 19,90
  freeFromCents: 19900, // frete grátis a partir de R$ 199
});

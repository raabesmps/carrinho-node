import { COUPONS, SHIPPING } from '../data/coupons.js';
import { calculateTotal } from './cart.js';
import { formatBRL, percentOf } from '../utils/money.js';

/*
 * CHECKOUT (a novidade do projeto)
 * ✅ frete fixo, grátis a partir de um valor mínimo
 * ✅ cupons de porcentagem, valor fixo e frete grátis, com valor mínimo de compra
 * ✅ o desconto nunca passa do subtotal (o total nunca fica negativo)
 */

export function findCoupon(code) {
  const normalized = String(code ?? '').trim().toUpperCase();
  return COUPONS.find((c) => c.code === normalized) ?? null;
}

/**
 * Confere se um cupom pode ser usado num carrinho com esse subtotal.
 * @returns {{ ok: true, coupon: object } | { ok: false, reason: string }}
 */
export function validateCoupon(code, subtotalCents) {
  const coupon = findCoupon(code);
  if (!coupon) return { ok: false, reason: `Cupom "${String(code).trim()}" não existe.` };
  if (subtotalCents === 0) return { ok: false, reason: 'O carrinho está vazio.' };
  if (subtotalCents < coupon.minCents) {
    const missing = formatBRL(coupon.minCents - subtotalCents);
    return { ok: false, reason: `${coupon.code} vale a partir de ${formatBRL(coupon.minCents)}. Faltam ${missing}.` };
  }
  return { ok: true, coupon };
}

export function calculateShipping(subtotalCents) {
  if (subtotalCents === 0 || subtotalCents >= SHIPPING.freeFromCents) return 0;
  return SHIPPING.feeCents;
}

/**
 * Monta o resumo do pedido.
 * @param {object[]} userCart
 * @param {string} [couponCode]
 */
export function calculateCheckout(userCart, couponCode) {
  const subtotal = calculateTotal(userCart);
  let shipping = calculateShipping(subtotal);
  let discount = 0;
  let coupon = null;
  let couponError = null;

  if (couponCode) {
    const check = validateCoupon(couponCode, subtotal);
    if (check.ok) {
      coupon = check.coupon;
      if (coupon.type === 'percent') discount = percentOf(subtotal, coupon.value);
      if (coupon.type === 'fixed') discount = coupon.value;
      if (coupon.type === 'shipping') shipping = 0;
      discount = Math.min(discount, subtotal);
    } else {
      couponError = check.reason;
    }
  }

  const missingForFreeShipping = shipping > 0 ? SHIPPING.freeFromCents - subtotal : 0;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping, coupon, couponError, missingForFreeShipping };
}

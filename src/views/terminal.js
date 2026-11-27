import { styleText } from 'node:util';
import { formatBRL } from '../utils/money.js';
import { countUnits } from '../services/cart.js';
import { COUPONS } from '../data/coupons.js';

/*
 * Tudo o que é impresso na tela fica aqui.
 * Os serviços (src/services) só calculam; este módulo só mostra.
 */

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
export const paint = (style, text) =>
  useColor ? [].concat(style).reduce((acc, s) => styleText(s, acc), String(text)) : String(text);

const out = (s = '') => console.log(s);
const line = (width = 52) => paint('dim', '─'.repeat(width));
const money = (cents) => formatBRL(cents).padStart(12);

export function renderTitle(text) {
  out(`\n${paint(['bold', 'red'], text)}`);
  out(line());
}

export function renderCatalog(products) {
  renderTitle('🏪 Catálogo');
  products.forEach((p, i) => {
    out(`  ${String(i + 1).padStart(2)}. ${p.emoji}  ${p.name.padEnd(30)} ${paint('bold', formatBRL(Math.round(p.price * 100)))}`);
  });
}

export function renderCart(userCart) {
  renderTitle(`🛒 Carrinho (${countUnits(userCart)} ${countUnits(userCart) === 1 ? 'unidade' : 'unidades'})`);
  if (userCart.length === 0) return out(paint('dim', '  Seu carrinho está vazio.'));
  userCart.forEach((item, i) => {
    out(`  ${i + 1}. ${item.name}`);
    out(paint('dim', `     ${formatBRL(item.priceCents)} × ${item.quantity}`) + `  →  subtotal ${paint('bold', formatBRL(item.subtotal()))}`);
  });
}

export function renderWishlist(wishlist) {
  renderTitle('💖 Lista de desejos');
  if (wishlist.length === 0) return out(paint('dim', '  Nada guardado por enquanto.'));
  wishlist.forEach((item, i) => out(`  ${i + 1}. ${item.name}  ${paint('dim', formatBRL(item.priceCents))}`));
}

export function renderCheckout(summary) {
  renderTitle('🧾 Resumo do pedido');
  out(`  Subtotal          ${money(summary.subtotal)}`);
  if (summary.coupon) {
    const label = `Cupom ${summary.coupon.code}`.padEnd(18);
    if (summary.coupon.type === 'shipping') out(paint('green', `  ${label}${'frete grátis'.padStart(12)}`));
    else out(paint('green', `  ${label}${money(-summary.discount)}`));
  }
  out(`  Frete             ${summary.shipping === 0 ? paint('green', 'grátis'.padStart(12)) : money(summary.shipping)}`);
  out(line());
  out(paint('bold', `  TOTAL             ${money(summary.total)}`));
  if (summary.couponError) out(paint('yellow', `\n  ⚠️  ${summary.couponError}`));
  if (summary.missingForFreeShipping > 0) {
    out(paint('cyan', `\n  🚚 Faltam ${formatBRL(summary.missingForFreeShipping)} para ganhar frete grátis.`));
  }
}

export function renderCoupons() {
  renderTitle('🏷️  Cupons disponíveis');
  COUPONS.forEach((c) => out(`  ${paint('bold', c.code.padEnd(12))} ${c.description}`));
}

export const say = {
  ok: (msg) => out(paint('green', `  ✅ ${msg}`)),
  warn: (msg) => out(paint('yellow', `  ⚠️  ${msg}`)),
  info: (msg) => out(paint('dim', `  ${msg}`)),
};

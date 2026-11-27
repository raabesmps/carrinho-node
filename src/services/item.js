import { toCents } from '../utils/money.js';

/** Gera um identificador a partir do nome: "Hot Wheels Ferrari" → "hot-wheels-ferrari". */
export function slugify(name) {
  return String(name)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Cria um item de carrinho.
 *
 * Correção em relação ao código da aula: lá o subtotal era `() => price * quantity`,
 * que "congela" a quantidade original. Depois de remover uma unidade, o subtotal
 * continuava com a quantidade antiga. Aqui o subtotal lê `this.quantity` na hora.
 *
 * @param {string} name   nome do produto
 * @param {number} price  preço unitário em reais (ex.: 20.99)
 * @param {number} [quantity=1] quantidade inteira, maior que zero
 */
export function createItem(name, price, quantity = 1) {
  const cleanName = String(name ?? '').trim();
  if (!cleanName) throw new Error('O item precisa de um nome.');
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error(`Quantidade inválida para "${cleanName}": ${quantity}`);

  return {
    id: slugify(cleanName),
    name: cleanName,
    priceCents: toCents(price),
    quantity,
    subtotal() {
      return this.priceCents * this.quantity;
    },
  };
}

export default createItem;

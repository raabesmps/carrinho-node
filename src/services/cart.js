import { slugify } from './item.js';

/*
 * CASOS DE USO DO CARRINHO
 * O carrinho é um array de itens (criados por createItem).
 * As funções só mexem nos dados e devolvem o resultado: quem imprime é src/views.
 *
 * ✅ adicionar item (se já existe, soma a quantidade)
 * ✅ remover uma unidade de um item
 * ✅ deletar o item inteiro
 * ✅ calcular subtotal de cada item e total do carrinho
 * ✅ esvaziar o carrinho
 */

const keyOf = (itemOrName) => (typeof itemOrName === 'string' ? slugify(itemOrName) : itemOrName?.id);

/** Procura um item pelo próprio item ou pelo nome (sem diferenciar maiúsculas e acentos). */
export function findItem(userCart, itemOrName) {
  const key = keyOf(itemOrName);
  return userCart.find((item) => item.id === key) ?? null;
}

/** Adiciona um item. Se o produto já está no carrinho, só aumenta a quantidade. */
export function addItem(userCart, item) {
  const existing = findItem(userCart, item);
  if (existing) {
    existing.quantity += item.quantity;
    return existing;
  }
  userCart.push(item);
  return item;
}

/**
 * Remove UMA unidade do item. Quando a quantidade chega a zero, o item sai do carrinho.
 * @returns {{ name: string, quantity: number } | null} quantidade restante, ou null se não achou
 */
export function removeItem(userCart, itemOrName) {
  const index = userCart.findIndex((item) => item.id === keyOf(itemOrName));
  if (index === -1) return null;

  const item = userCart[index];
  item.quantity -= 1;
  if (item.quantity === 0) userCart.splice(index, 1);
  return { name: item.name, quantity: item.quantity };
}

/** Deleta o item inteiro, qualquer que seja a quantidade. Devolve o item removido, ou null. */
export function deleteItem(userCart, itemOrName) {
  const index = userCart.findIndex((item) => item.id === keyOf(itemOrName));
  if (index === -1) return null;
  return userCart.splice(index, 1)[0];
}

/** Soma dos subtotais, em centavos. */
export function calculateTotal(userCart) {
  return userCart.reduce((total, item) => total + item.subtotal(), 0);
}

/** Quantidade total de unidades no carrinho. */
export function countUnits(userCart) {
  return userCart.reduce((total, item) => total + item.quantity, 0);
}

export function clearCart(userCart) {
  userCart.length = 0;
}

import { createItem } from './item.js';
import { addItem, deleteItem, findItem } from './cart.js';

/*
 * LISTA DE DESEJOS
 * No código da aula ela é declarada (myWhishList) mas nunca usada. Aqui ela funciona:
 * ✅ adicionar à lista (sem duplicar)
 * ✅ "salvar para depois": tira o item do carrinho e guarda na lista
 * ✅ mover da lista para o carrinho
 */

export function addToWishlist(wishlist, item) {
  if (findItem(wishlist, item)) return false;
  wishlist.push(item);
  return true;
}

export function removeFromWishlist(wishlist, itemOrName) {
  return deleteItem(wishlist, itemOrName);
}

/** Tira o item inteiro do carrinho e guarda na lista de desejos. */
export function saveForLater(userCart, wishlist, itemOrName) {
  const item = deleteItem(userCart, itemOrName);
  if (!item) return null;
  addToWishlist(wishlist, item);
  return item;
}

/** Leva o item da lista de desejos para o carrinho, com 1 unidade. */
export function moveToCart(wishlist, userCart, itemOrName) {
  const wished = deleteItem(wishlist, itemOrName);
  if (!wished) return null;
  return addItem(userCart, createItem(wished.name, wished.priceCents / 100, 1));
}

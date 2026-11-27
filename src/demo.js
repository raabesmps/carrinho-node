/*
 * Demonstração: o mesmo roteiro do index.js da aula, agora com os módulos melhorados.
 * Rode com: npm run demo
 */
import * as cartService from './services/cart.js';
import * as wishlistService from './services/wishlist.js';
import { calculateCheckout } from './services/checkout.js';
import createItem from './services/item.js';
import * as view from './views/terminal.js';

const myCart = [];
const myWishlist = [];

console.log(view.paint('bold', '\nBem-vinda(o) ao seu carrinho! 🛒'));

// criando dois itens
const item1 = createItem('hotwheels ferrari', 20.99, 1);
const item2 = createItem('hotwheels lamborghini', 39.99, 3);

// adicionando ao carrinho
cartService.addItem(myCart, item1);
cartService.addItem(myCart, item2);
view.renderCart(myCart);

// removendo uma unidade da lamborghini (de 3 para 2)
cartService.removeItem(myCart, item2);
console.log();
view.say.info('➖ removida 1 unidade de hotwheels lamborghini');
view.renderCart(myCart);

// salvando a ferrari para depois
wishlistService.saveForLater(myCart, myWishlist, item1);
console.log();
view.say.info('💖 hotwheels ferrari foi para a lista de desejos');
view.renderCart(myCart);
view.renderWishlist(myWishlist);

// total com cupom
view.renderCheckout(calculateCheckout(myCart, 'DIO10'));
console.log();

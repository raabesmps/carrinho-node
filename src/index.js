#!/usr/bin/env node
/*
 * Loja interativa no terminal. Rode com: npm start
 * Usa os mesmos módulos da demo: services (regras), views (tela) e data (catálogo e cupons).
 */
import { createInterface } from 'node:readline';
import * as cartService from './services/cart.js';
import * as wishlistService from './services/wishlist.js';
import { calculateCheckout, validateCoupon } from './services/checkout.js';
import createItem from './services/item.js';
import { PRODUCTS } from './data/products.js';
import * as view from './views/terminal.js';

const myCart = [];
const myWishlist = [];
let couponCode = null;

const HELP = `
  catalogo                  mostra os produtos
  add <nº|nome> [qtd]       coloca no carrinho (ex.: add 3 2)
  remover <nº|nome>         tira 1 unidade de um item do carrinho
  deletar <nº|nome>         tira o item inteiro do carrinho
  carrinho                  mostra o carrinho
  desejo <nº|nome>          salva um item do carrinho para depois
  mover <nº|nome>           leva um item da lista de desejos para o carrinho
  lista                     mostra a lista de desejos
  cupons                    mostra os cupons disponíveis
  cupom <código>            aplica um cupom (sem código, retira o cupom)
  total                     mostra o resumo do pedido
  finalizar                 fecha o pedido
  ajuda                     mostra estes comandos
  sair                      sai da loja`;

/** Aceita a posição na lista (1, 2, 3...) ou o nome. */
function resolve(list, ref) {
  const n = Number(ref);
  if (Number.isInteger(n) && n >= 1 && n <= list.length) return list[n - 1];
  return cartService.findItem(list, ref);
}

function resolveProduct(ref) {
  const n = Number(ref);
  if (Number.isInteger(n)) return PRODUCTS[n - 1] ?? null;
  const wanted = createItem(ref, 0).id;
  return PRODUCTS.find((p) => createItem(p.name, 0).id === wanted) ?? null;
}

/** Separa "add pião de madeira 2" em nome = "pião de madeira" e quantidade = 2. */
function splitQuantity(args) {
  const last = args.at(-1);
  if (args.length > 1 && /^\d+$/.test(last)) return { ref: args.slice(0, -1).join(' '), qty: Number(last) };
  return { ref: args.join(' '), qty: 1 };
}

const commands = {
  catalogo: () => view.renderCatalog(PRODUCTS),
  carrinho: () => view.renderCart(myCart),
  lista: () => view.renderWishlist(myWishlist),
  cupons: () => view.renderCoupons(),
  ajuda: () => console.log(HELP),

  add(args) {
    const { ref, qty } = splitQuantity(args);
    const product = resolveProduct(ref);
    if (!product) return view.say.warn(`Produto "${ref}" não está no catálogo. Digite "catalogo".`);
    if (qty < 1) return view.say.warn('A quantidade precisa ser maior que zero.');
    const item = cartService.addItem(myCart, createItem(product.name, product.price, qty));
    view.say.ok(`${product.emoji} ${product.name} (+${qty}) · agora são ${item.quantity} no carrinho.`);
  },

  remover(args) {
    const item = resolve(myCart, args.join(' '));
    if (!item) return view.say.warn('Esse item não está no carrinho.');
    const result = cartService.removeItem(myCart, item);
    view.say.ok(result.quantity ? `1 unidade a menos de ${result.name} (restam ${result.quantity}).` : `${result.name} saiu do carrinho.`);
  },

  deletar(args) {
    const item = resolve(myCart, args.join(' '));
    if (!item) return view.say.warn('Esse item não está no carrinho.');
    cartService.deleteItem(myCart, item);
    view.say.ok(`${item.name} saiu do carrinho.`);
  },

  desejo(args) {
    const item = resolve(myCart, args.join(' '));
    if (!item) return view.say.warn('Esse item não está no carrinho.');
    wishlistService.saveForLater(myCart, myWishlist, item);
    view.say.ok(`💖 ${item.name} foi para a lista de desejos.`);
  },

  mover(args) {
    const item = resolve(myWishlist, args.join(' '));
    if (!item) return view.say.warn('Esse item não está na lista de desejos.');
    wishlistService.moveToCart(myWishlist, myCart, item);
    view.say.ok(`🛒 ${item.name} voltou para o carrinho.`);
  },

  cupom(args) {
    if (args.length === 0) {
      couponCode = null;
      return view.say.ok('Cupom retirado.');
    }
    const check = validateCoupon(args[0], cartService.calculateTotal(myCart));
    if (!check.ok) return view.say.warn(check.reason);
    couponCode = check.coupon.code;
    view.say.ok(`🏷️  Cupom ${couponCode} aplicado: ${check.coupon.description}.`);
  },

  total: () => view.renderCheckout(calculateCheckout(myCart, couponCode)),

  finalizar() {
    if (myCart.length === 0) return view.say.warn('O carrinho está vazio. Que tal dar uma olhada no "catalogo"?');
    const summary = calculateCheckout(myCart, couponCode);
    view.renderCart(myCart);
    view.renderCheckout(summary);
    console.log(view.paint(['bold', 'green'], '\n  🎉 Pedido confirmado! Valeu pela compra.'));
    cartService.clearCart(myCart);
    couponCode = null;
  },
};

const ALIASES = { c: 'catalogo', '?': 'ajuda', help: 'ajuda', rm: 'remover', del: 'deletar', checkout: 'finalizar', adicionar: 'add' };

function run(input) {
  const [rawCommand, ...args] = input.trim().split(/\s+/);
  if (!rawCommand) return;
  const name = ALIASES[rawCommand.toLowerCase()] ?? rawCommand.toLowerCase();
  const command = commands[name];
  if (!command) return view.say.warn(`Comando "${rawCommand}" não existe. Digite "ajuda".`);
  if (['add', 'remover', 'deletar', 'desejo', 'mover'].includes(name) && args.length === 0) {
    return view.say.warn(`Diga qual item. Ex.: ${name} 1`);
  }
  try {
    command(args);
  } catch (err) {
    view.say.warn(err.message);
  }
}

console.log(view.paint(['bold', 'red'], '\n  🛒 Lojinha Node: carrinho de compras no terminal'));
view.say.info('Digite "ajuda" para ver os comandos.');
commands.catalogo();
console.log();

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
rl.setPrompt(view.paint('cyan', '🛍️  > '));
rl.prompt();

for await (const input of rl) {
  if (/^(sair|exit|quit)$/i.test(input.trim())) break;
  run(input);
  console.log();
  rl.prompt();
}
rl.close();
console.log(view.paint('dim', '  Até a próxima! 👋\n'));

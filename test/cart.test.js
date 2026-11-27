import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createItem } from '../src/services/item.js';
import * as cart from '../src/services/cart.js';
import * as wishlist from '../src/services/wishlist.js';
import { calculateCheckout, validateCoupon } from '../src/services/checkout.js';
import { formatBRL, toCents } from '../src/utils/money.js';

const ferrari = () => createItem('hotwheels ferrari', 20.99, 1);
const lambo = () => createItem('hotwheels lamborghini', 39.99, 3);

describe('dinheiro', () => {
  test('guarda em centavos e evita erro de ponto flutuante', () => {
    assert.equal(toCents(0.1) + toCents(0.2), 30);
    assert.equal(toCents(20.99), 2099);
  });
  test('formata em real', () => {
    assert.equal(formatBRL(123456), 'R$ 1.234,56');
  });
  test('rejeita preço negativo ou inválido', () => {
    assert.throws(() => toCents(-1));
    assert.throws(() => toCents('abc'));
  });
});

describe('item', () => {
  test('calcula o subtotal', () => {
    assert.equal(lambo().subtotal(), 11997);
  });
  test('o subtotal acompanha a quantidade atual (bug do código da aula)', () => {
    const item = lambo();
    item.quantity -= 1;
    assert.equal(item.subtotal(), 7998);
  });
  test('valida nome e quantidade', () => {
    assert.throws(() => createItem('', 10));
    assert.throws(() => createItem('x', 10, 0));
    assert.throws(() => createItem('x', 10, 1.5));
  });
});

describe('carrinho', () => {
  test('adiciona itens e calcula o total', () => {
    const c = [];
    cart.addItem(c, ferrari());
    cart.addItem(c, lambo());
    assert.equal(cart.calculateTotal(c), 2099 + 11997);
  });

  test('adicionar o mesmo produto soma a quantidade em vez de duplicar', () => {
    const c = [];
    cart.addItem(c, ferrari());
    cart.addItem(c, createItem('HotWheels Ferrari', 20.99, 2));
    assert.equal(c.length, 1);
    assert.equal(c[0].quantity, 3);
  });

  test('remover tira uma unidade e, na última, tira o item', () => {
    const c = [lambo()];
    cart.removeItem(c, 'hotwheels lamborghini');
    assert.equal(c[0].quantity, 2);
    assert.equal(cart.calculateTotal(c), 7998);
    cart.removeItem(c, 'hotwheels lamborghini');
    cart.removeItem(c, 'hotwheels lamborghini');
    assert.equal(c.length, 0);
    assert.equal(cart.removeItem(c, 'hotwheels lamborghini'), null);
  });

  test('deletar tira o item inteiro', () => {
    const c = [ferrari(), lambo()];
    assert.equal(cart.deleteItem(c, 'hotwheels lamborghini').quantity, 3);
    assert.equal(c.length, 1);
    assert.equal(cart.deleteItem(c, 'não existe'), null);
  });

  test('busca ignora maiúsculas e acentos', () => {
    const c = [createItem('Pião de Madeira', 15, 1)];
    assert.ok(cart.findItem(c, 'piao de madeira'));
  });

  test('conta unidades e esvazia', () => {
    const c = [ferrari(), lambo()];
    assert.equal(cart.countUnits(c), 4);
    cart.clearCart(c);
    assert.equal(c.length, 0);
  });
});

describe('lista de desejos', () => {
  test('não duplica itens', () => {
    const l = [];
    assert.equal(wishlist.addToWishlist(l, ferrari()), true);
    assert.equal(wishlist.addToWishlist(l, ferrari()), false);
  });

  test('salvar para depois e voltar ao carrinho', () => {
    const c = [lambo()];
    const l = [];
    wishlist.saveForLater(c, l, 'hotwheels lamborghini');
    assert.equal(c.length, 0);
    assert.equal(l.length, 1);
    const moved = wishlist.moveToCart(l, c, 'hotwheels lamborghini');
    assert.equal(moved.quantity, 1);
    assert.equal(l.length, 0);
  });
});

describe('checkout', () => {
  test('cobra frete abaixo de R$ 199 e informa quanto falta para o grátis', () => {
    const r = calculateCheckout([ferrari()]);
    assert.equal(r.shipping, 1990);
    assert.equal(r.total, 2099 + 1990);
    assert.equal(r.missingForFreeShipping, 19900 - 2099);
  });

  test('frete grátis a partir de R$ 199', () => {
    const r = calculateCheckout([createItem('console', 199, 1)]);
    assert.equal(r.shipping, 0);
  });

  test('carrinho vazio não cobra frete', () => {
    assert.equal(calculateCheckout([]).total, 0);
  });

  test('cupom de porcentagem', () => {
    const r = calculateCheckout([lambo()], 'dio10');
    assert.equal(r.discount, 1200); // 10% de 119,97 = 11,997 → 12,00
  });

  test('cupom de valor fixo respeita o valor mínimo', () => {
    assert.equal(validateCoupon('NODE20', 14999).ok, false);
    const r = calculateCheckout([createItem('patinete', 150, 1)], 'NODE20');
    assert.equal(r.discount, 2000);
  });

  test('cupom de frete grátis', () => {
    const r = calculateCheckout([ferrari()], 'FRETEGRATIS');
    assert.equal(r.shipping, 0);
    assert.equal(r.total, 2099);
  });

  test('cupom inválido não quebra o pedido e explica o motivo', () => {
    const r = calculateCheckout([ferrari()], 'XPTO');
    assert.equal(r.discount, 0);
    assert.match(r.couponError, /não existe/);
  });
});

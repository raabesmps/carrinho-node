# 🛒 Carrinho Node: carrinho de compras em Node.js

[![testes](https://github.com/raabesmps/carrinho-node/actions/workflows/test.yml/badge.svg)](https://github.com/raabesmps/carrinho-node/actions/workflows/test.yml)
![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-339933?logo=node.js&logoColor=white)
![dependências](https://img.shields.io/badge/depend%C3%AAncias-zero-blue)

Desafio de projeto da **Formação Node.js da [DIO](https://www.dio.me/)**: recriar a lógica por trás do carrinho de compras de um e-commerce, com o carrinho guardando itens e calculando **subtotais e total automaticamente**, tudo organizado em **módulos**.

Enunciado original: [digitalinnovationone/formacao-nodejs › 06-shopee-cart](https://github.com/digitalinnovationone/formacao-nodejs/tree/main/06-shopee-cart).

```
🛒 Carrinho (3 unidades)
────────────────────────────────────────────────────
  1. Pião de madeira
     R$ 15,00 × 2  →  subtotal R$ 30,00
  2. Carrinho de corrida vermelho
     R$ 20,99 × 1  →  subtotal R$ 20,99

🧾 Resumo do pedido
────────────────────────────────────────────────────
  Subtotal              R$ 50,99
  Cupom DIO10           -R$ 5,10
  Frete                 R$ 19,90
────────────────────────────────────────────────────
  TOTAL                 R$ 65,79

  🚚 Faltam R$ 148,01 para ganhar frete grátis.
```

## 🚀 Como rodar

Requisito: **Node.js 20 ou superior**. Não há dependências para instalar.

```bash
git clone https://github.com/raabesmps/carrinho-node.git
cd carrinho-node

npm run demo   # o roteiro da aula: cria itens, adiciona, remove e calcula o total
npm start      # a lojinha interativa no terminal
npm test       # os testes
```

### Comandos da loja (`npm start`)

| Comando | O que faz |
|---|---|
| `catalogo` | mostra os produtos |
| `add <nº\|nome> [qtd]` | coloca no carrinho, ex.: `add 3 2` ou `add pião de madeira` |
| `remover <nº\|nome>` | tira **1 unidade** de um item |
| `deletar <nº\|nome>` | tira o item inteiro |
| `carrinho` | mostra o carrinho com subtotais |
| `desejo <nº\|nome>` | salva um item do carrinho para depois |
| `mover <nº\|nome>` | leva um item da lista de desejos de volta ao carrinho |
| `lista` | mostra a lista de desejos |
| `cupons` / `cupom <código>` | lista os cupons / aplica um cupom |
| `total` | resumo com subtotal, desconto, frete e total |
| `finalizar` | fecha o pedido |
| `sair` | sai da loja |

## ✅ O que o desafio pede

- [x] Criar itens com nome, preço, quantidade e **subtotal**
- [x] Adicionar itens ao carrinho
- [x] Remover um item (diminui 1 unidade; na última, o item sai do carrinho)
- [x] Deletar o item inteiro
- [x] Calcular o **total** do carrinho automaticamente
- [x] Mostrar a lista do carrinho
- [x] Código **modularizado** com ES Modules (`import` / `export`)

## 🔧 Melhorias em relação ao código da aula

| No código da aula | Aqui |
|---|---|
| 🐛 O subtotal era `() => price * quantity`, que **congela a quantidade original**. Depois de remover uma unidade, o subtotal e o total continuavam com a quantidade antiga. | O subtotal lê `this.quantity` na hora. Tem um teste só para esse caso. |
| Preços em `float` (`0.1 + 0.2 = 0.30000000000000004`) e total impresso sem formatação | Valores guardados em **centavos** e exibidos em real: `R$ 1.234,56` |
| Adicionar o mesmo produto duas vezes criava duas linhas | Soma a quantidade na linha que já existe |
| `myWhishList` declarada e nunca usada | **Lista de desejos** funcionando: salvar para depois e voltar ao carrinho |
| Funções `async` sem nada assíncrono, e regras misturadas com `console.log` | Funções síncronas que **devolvem resultados**. A tela fica num módulo separado (`views`) |
| Busca pelo nome exato | Busca sem diferenciar maiúsculas e acentos (`pião` = `Piao`) |
| Sem validação | Rejeita nome vazio, preço negativo e quantidade inválida |

## ✨ A novidade: cupons e frete

O carrinho também calcula um **checkout** completo:

- 🚚 **Frete** de R$ 19,90, **grátis a partir de R$ 199**. O resumo avisa quanto falta para ganhar.
- 🏷️ **Cupons** com regras e valor mínimo:

| Cupom | Benefício | Mínimo |
|---|---|---|
| `DIO10` | 10% de desconto | R$ 50 |
| `NODE20` | R$ 20 de desconto | R$ 150 |
| `FRETEGRATIS` | frete grátis | qualquer valor |

Cupom inexistente ou abaixo do mínimo não quebra o pedido: o resumo explica o motivo ("NODE20 vale a partir de R$ 150,00. Faltam R$ 99,01."). O desconto nunca passa do subtotal.

## 🧱 Estrutura

```
src/
├── index.js              # loja interativa (npm start)
├── demo.js               # roteiro da aula com os módulos novos (npm run demo)
├── services/             # regras: só calculam, não imprimem nada
│   ├── item.js           # createItem e subtotal
│   ├── cart.js           # adicionar, remover, deletar, total
│   ├── wishlist.js       # lista de desejos
│   └── checkout.js       # frete e cupons
├── views/
│   └── terminal.js       # tudo o que aparece na tela
├── data/
│   ├── products.js       # catálogo da loja
│   └── coupons.js        # cupons e regra de frete
└── utils/
    └── money.js          # centavos e formatação em real
test/
└── cart.test.js          # 21 testes com node:test
```

A ideia da modularização: cada arquivo tem uma responsabilidade. Os `services` não sabem que existe terminal, então dá para testá-los sozinhos ou reaproveitá-los numa API ou num site sem mudar uma linha.

## 🧪 Testes

```bash
npm test
```

Cobrem dinheiro em centavos, criação e validação de itens, o bug do subtotal, todos os casos de uso do carrinho, a lista de desejos, o frete e os três tipos de cupom. O GitHub Actions roda os testes, a demo e um roteiro da loja em Node 20, 22 e 24 a cada push.

## 📄 Licença

[MIT](LICENSE)

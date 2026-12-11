# Carrinho de compras

Um projeto só, com dois padrões:

- **Strategy** calcula o frete. `StandardShipping` cobra 5, `ExpressShipping` cobra 15% e `OvernightShipping` cobra 25. O `Checkout` troca a regra com `setStrategy`.
- **Builder** monta o carrinho passo a passo. O `CartDirector` define a ordem das etapas. O mesmo roteiro produz um `ShoppingCart` ou um `OrderReceipt`.

O frete do carrinho passa pelo `Checkout`. O cupom e o embrulho ficam no Builder.

| Compra | Conta | Total |
| --- | --- | --- |
| 2 camisetas e frete padrão | 80 + 5 | 85 |
| Camiseta, caneca, frete expresso e cupom de 10 | 70 + 10,50 − 10 | 70,50 |
| Livro e frete noturno | 55 + 25 | 80 |
| Pedido de 100 no `Checkout` | padrão, expresso, noturno | 105, 115, 125 |

## Como rodar

```bash
npm install
npm test
npm run demo
npm start
```

`npm start` abre a interface em [http://127.0.0.1:4173](http://127.0.0.1:4173). `npm run demo` imprime o mesmo exemplo no terminal.

## Uso

```typescript
import {
  CartDirector,
  OrderReceiptBuilder,
  ShoppingCartBuilder,
} from "./src/index.js";

const director = new CartDirector();
const cartBuilder = new ShoppingCartBuilder();

director.constructSimplePurchase(cartBuilder);
cartBuilder.getProduct().describe();

const receiptBuilder = new OrderReceiptBuilder();
director.constructSimplePurchase(receiptBuilder);
receiptBuilder.getProduct().describe();
```

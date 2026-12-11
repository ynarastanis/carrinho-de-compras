import {
  CartDirector,
  Checkout,
  ExpressShipping,
  OrderReceiptBuilder,
  OvernightShipping,
  ShoppingCartBuilder,
  StandardShipping,
} from "./index.js";

const director = new CartDirector();
const cartBuilder = new ShoppingCartBuilder();

director.constructSimplePurchase(cartBuilder);
console.log(cartBuilder.getProduct().describe());

const receiptBuilder = new OrderReceiptBuilder();
director.constructSimplePurchase(receiptBuilder);
console.log(receiptBuilder.getProduct().describe());

director.constructGiftPurchase(cartBuilder);
console.log(cartBuilder.getProduct().describe());

const checkout = new Checkout(new StandardShipping());
console.log(checkout.getTotal(100));

checkout.setStrategy(new ExpressShipping());
console.log(checkout.getTotal(100));

checkout.setStrategy(new OvernightShipping());
console.log(checkout.getTotal(100));

const customBuilder = new ShoppingCartBuilder();
customBuilder.setCustomer("Ana");
customBuilder.addItem("Livro", 55, 1);
customBuilder.setShipping("noturno", new OvernightShipping());
console.log(customBuilder.getProduct().describe());

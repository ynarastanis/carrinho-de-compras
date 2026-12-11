import { describe, expect, it } from "vitest";
import {
  CartDirector,
  Checkout,
  OrderReceiptBuilder,
  OvernightShipping,
  ShoppingCartBuilder,
  StandardShipping,
} from "../src/index.js";

describe("Carrinho com Builder e Strategy", () => {
  const director = new CartDirector();

  it("monta uma compra simples e cobra o frete pelo Checkout", () => {
    const builder = new ShoppingCartBuilder();
    director.constructSimplePurchase(builder);
    const cart = builder.getProduct();
    const checkout = new Checkout(new StandardShipping());

    expect(cart.itemsTotal()).toBe(80);
    expect(cart.shippingCost).toBe(checkout.getTotal(80) - 80);
    expect(cart.total()).toBe(85);
    expect(cart.describe()).toBe(
      "Ana: Camiseta x2, frete padrão 5.00, total 85.00",
    );
  });

  it("repete as mesmas etapas e produz o recibo da compra", () => {
    const builder = new OrderReceiptBuilder();
    director.constructSimplePurchase(builder);

    expect(builder.getProduct().describe()).toBe(
      "Cliente: Ana | Camiseta x2 = 80.00 | Frete padrão: 5.00 | Total: 85.00",
    );
  });

  it("reutiliza o builder para uma compra com cupom, frete expresso e embrulho", () => {
    const builder = new ShoppingCartBuilder();

    director.constructSimplePurchase(builder);
    const simpleCart = builder.getProduct();

    director.constructGiftPurchase(builder);
    const giftCart = builder.getProduct();

    expect(simpleCart.total()).toBe(85);
    expect(giftCart.shippingCost).toBe(10.5);
    expect(giftCart.total()).toBe(70.5);
    expect(giftCart.describe()).toBe(
      "Ana: Camiseta x1, Caneca x1, frete expresso 10.50, cupom BEMVINDO -10.00, embrulho para presente, total 70.50",
    );
  });

  it("coloca a estratégia noturna direto no carrinho, sem o diretor", () => {
    const builder = new ShoppingCartBuilder();
    builder.setCustomer("Ana");
    builder.addItem("Livro", 55, 1);
    builder.setShipping("noturno", new OvernightShipping());

    const cart = builder.getProduct();

    expect(cart.total()).toBe(80);
    expect(cart.describe()).toBe(
      "Ana: Livro x1, frete noturno 25.00, total 80.00",
    );
  });
});

import { describe, expect, it } from "vitest";
import {
  OrderInputError,
  placeGiftPurchase,
  placeOrder,
  placeSimplePurchase,
} from "../src/place-order.js";

describe("Pedidos da interface", () => {
  it("monta a compra simples pelo diretor", () => {
    const order = placeSimplePurchase();

    expect(order.total).toBe(85);
    expect(order.cartText).toBe(
      "Ana: Camiseta x2, frete padrão 5.00, total 85.00",
    );
    expect(order.receiptText).toBe(
      "Cliente: Ana | Camiseta x2 = 80.00 | Frete padrão: 5.00 | Total: 85.00",
    );
    expect(order.shipping).toBe("standard");
  });

  it("monta a compra para presente pelo diretor", () => {
    const order = placeGiftPurchase();

    expect(order.total).toBe(70.5);
    expect(order.coupon).toEqual({ code: "BEMVINDO", discount: 10 });
    expect(order.giftWrap).toBe(true);
    expect(order.shipping).toBe("express");
  });

  it("monta uma compra personalizada com frete noturno", () => {
    const order = placeOrder({
      customer: "Ana",
      items: [{ name: "Livro", price: 55, quantity: 1 }],
      shipping: "overnight",
      giftWrap: false,
    });

    expect(order.total).toBe(80);
    expect(order.cartText).toBe(
      "Ana: Livro x1, frete noturno 25.00, total 80.00",
    );
    expect(order.steps).toContain(
      'setShipping("noturno", OvernightShipping)',
    );
  });

  it("recusa uma compra sem itens", () => {
    expect(() =>
      placeOrder({
        customer: "Ana",
        items: [],
        shipping: "standard",
      }),
    ).toThrow(OrderInputError);
  });
});

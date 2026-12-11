import { describe, expect, it } from "vitest";
import {
  Checkout,
  ExpressShipping,
  OvernightShipping,
  StandardShipping,
} from "../src/index.js";

describe("Checkout com Strategy", () => {
  it("soma o frete padrão fixo de 5 ao pedido", () => {
    const checkout = new Checkout(new StandardShipping());

    expect(checkout.getTotal(100)).toBe(105);
    expect(checkout.getTotal(0)).toBe(5);
  });

  it("calcula o frete expresso como 15% do pedido", () => {
    const checkout = new Checkout(new ExpressShipping());

    expect(checkout.getTotal(100)).toBe(115);
    expect(checkout.getTotal(200)).toBe(230);
  });

  it("soma o frete noturno fixo de 25 ao pedido", () => {
    const checkout = new Checkout(new OvernightShipping());

    expect(checkout.getTotal(100)).toBe(125);
    expect(checkout.getTotal(40)).toBe(65);
  });

  it("troca a estratégia em tempo de execução sem alterar o Checkout", () => {
    const checkout = new Checkout(new StandardShipping());

    expect(checkout.getTotal(100)).toBe(105);

    checkout.setStrategy(new ExpressShipping());
    expect(checkout.getTotal(100)).toBe(115);

    checkout.setStrategy(new OvernightShipping());
    expect(checkout.getTotal(100)).toBe(125);

    checkout.setStrategy(new StandardShipping());
    expect(checkout.getTotal(100)).toBe(105);
  });
});

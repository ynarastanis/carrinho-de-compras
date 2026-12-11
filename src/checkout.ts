import type { ShippingStrategy } from "./shipping-strategy.js";

export class Checkout {
  private strategy: ShippingStrategy;

  constructor(strategy: ShippingStrategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy: ShippingStrategy): void {
    this.strategy = strategy;
  }

  getTotal(orderAmount: number): number {
    return orderAmount + this.strategy.calculate(orderAmount);
  }
}

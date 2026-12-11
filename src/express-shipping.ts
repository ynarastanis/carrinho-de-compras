import type { ShippingStrategy } from "./shipping-strategy.js";

export class ExpressShipping implements ShippingStrategy {
  calculate(orderAmount: number): number {
    return orderAmount * 0.15;
  }
}

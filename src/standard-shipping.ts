import type { ShippingStrategy } from "./shipping-strategy.js";

export class StandardShipping implements ShippingStrategy {
  calculate(_orderAmount: number): number {
    return 5.0;
  }
}

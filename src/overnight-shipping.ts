import type { ShippingStrategy } from "./shipping-strategy.js";

export class OvernightShipping implements ShippingStrategy {
  calculate(_orderAmount: number): number {
    return 25.0;
  }
}

export interface ShippingStrategy {
  calculate(orderAmount: number): number;
}

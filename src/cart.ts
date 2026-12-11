import type { ShippingStrategy } from "./shipping-strategy.js";
import { Checkout } from "./checkout.js";
import { ExpressShipping } from "./express-shipping.js";
import { StandardShipping } from "./standard-shipping.js";

function money(value: number): string {
  return value.toFixed(2);
}

function quoteShipping(strategy: ShippingStrategy, itemsTotal: number): number {
  const checkout = new Checkout(strategy);
  return checkout.getTotal(itemsTotal) - itemsTotal;
}

export class CartItem {
  constructor(
    readonly name: string,
    readonly price: number,
    readonly quantity: number,
  ) {}

  subtotal(): number {
    return this.price * this.quantity;
  }
}

export class ShoppingCart {
  customer = "";
  readonly items: CartItem[] = [];
  shippingLabel = "";
  shippingCost = 0;
  coupon = "";
  discount = 0;
  giftWrap = false;

  itemsTotal(): number {
    return this.items.reduce((sum, item) => sum + item.subtotal(), 0);
  }

  total(): number {
    return this.itemsTotal() + this.shippingCost - this.discount;
  }

  describe(): string {
    const parts = [`${this.customer}: ${this.itemList()}`];
    if (this.shippingLabel) {
      parts.push(`frete ${this.shippingLabel} ${money(this.shippingCost)}`);
    }
    if (this.coupon) {
      parts.push(`cupom ${this.coupon} -${money(this.discount)}`);
    }
    if (this.giftWrap) parts.push("embrulho para presente");
    parts.push(`total ${money(this.total())}`);
    return parts.join(", ");
  }

  private itemList(): string {
    return this.items
      .map((item) => `${item.name} x${item.quantity}`)
      .join(", ");
  }
}

export class OrderReceipt {
  private readonly lines: string[] = [];

  add(line: string): void {
    this.lines.push(line);
  }

  describe(): string {
    return this.lines.join(" | ");
  }
}

export interface CartBuilder {
  reset(): void;
  setCustomer(name: string): void;
  addItem(name: string, price: number, quantity: number): void;
  setShipping(label: string, strategy: ShippingStrategy): void;
  applyCoupon(code: string, discount: number): void;
  setGiftWrap(enabled: boolean): void;
}

export class ShoppingCartBuilder implements CartBuilder {
  private cart = new ShoppingCart();
  private shippingLabel = "";
  private shipping: ShippingStrategy | undefined;

  reset(): void {
    this.cart = new ShoppingCart();
    this.shippingLabel = "";
    this.shipping = undefined;
  }

  setCustomer(name: string): void {
    this.cart.customer = name;
  }

  addItem(name: string, price: number, quantity: number): void {
    this.cart.items.push(new CartItem(name, price, quantity));
  }

  setShipping(label: string, strategy: ShippingStrategy): void {
    this.shippingLabel = label;
    this.shipping = strategy;
  }

  applyCoupon(code: string, discount: number): void {
    this.cart.coupon = code;
    this.cart.discount = discount;
  }

  setGiftWrap(enabled: boolean): void {
    this.cart.giftWrap = enabled;
  }

  getProduct(): ShoppingCart {
    if (this.shipping) {
      this.cart.shippingLabel = this.shippingLabel;
      this.cart.shippingCost = quoteShipping(
        this.shipping,
        this.cart.itemsTotal(),
      );
    }
    const product = this.cart;
    this.reset();
    return product;
  }
}

export class OrderReceiptBuilder implements CartBuilder {
  private receipt = new OrderReceipt();
  private itemsTotal = 0;
  private shippingCost = 0;
  private discount = 0;

  reset(): void {
    this.receipt = new OrderReceipt();
    this.itemsTotal = 0;
    this.shippingCost = 0;
    this.discount = 0;
  }

  setCustomer(name: string): void {
    this.receipt.add(`Cliente: ${name}`);
  }

  addItem(name: string, price: number, quantity: number): void {
    const subtotal = price * quantity;
    this.itemsTotal += subtotal;
    this.receipt.add(`${name} x${quantity} = ${money(subtotal)}`);
  }

  setShipping(label: string, strategy: ShippingStrategy): void {
    this.shippingCost = quoteShipping(strategy, this.itemsTotal);
    this.receipt.add(`Frete ${label}: ${money(this.shippingCost)}`);
  }

  applyCoupon(code: string, discount: number): void {
    this.discount = discount;
    this.receipt.add(`Cupom ${code}: -${money(discount)}`);
  }

  setGiftWrap(enabled: boolean): void {
    if (enabled) this.receipt.add("Embrulho para presente");
  }

  getProduct(): OrderReceipt {
    const total = this.itemsTotal + this.shippingCost - this.discount;
    this.receipt.add(`Total: ${money(total)}`);
    const product = this.receipt;
    this.reset();
    return product;
  }
}

export class CartDirector {
  constructSimplePurchase(builder: CartBuilder): void {
    builder.reset();
    builder.setCustomer("Ana");
    builder.addItem("Camiseta", 40, 2);
    builder.setShipping("padrão", new StandardShipping());
  }

  constructGiftPurchase(builder: CartBuilder): void {
    builder.reset();
    builder.setCustomer("Ana");
    builder.addItem("Camiseta", 40, 1);
    builder.addItem("Caneca", 30, 1);
    builder.setShipping("expresso", new ExpressShipping());
    builder.applyCoupon("BEMVINDO", 10);
    builder.setGiftWrap(true);
  }
}

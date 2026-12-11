import type { CartBuilder } from "./cart.js";
import type { ShippingStrategy } from "./shipping-strategy.js";
import {
  CartDirector,
  OrderReceiptBuilder,
  ShoppingCart,
  ShoppingCartBuilder,
} from "./cart.js";
import { ExpressShipping } from "./express-shipping.js";
import { OvernightShipping } from "./overnight-shipping.js";
import { StandardShipping } from "./standard-shipping.js";

export type ShippingChoice = "standard" | "express" | "overnight";

export interface OrderItemInput {
  name: string;
  price: number;
  quantity: number;
}

export interface OrderRequest {
  customer: string;
  items: OrderItemInput[];
  shipping: ShippingChoice;
  coupon?: { code: string; discount: number } | null;
  giftWrap?: boolean;
}

export interface PlacedOrder {
  title: string;
  customer: string;
  items: OrderItemInput[];
  shipping: ShippingChoice;
  shippingLabel: string;
  shippingRule: string;
  coupon: { code: string; discount: number } | null;
  giftWrap: boolean;
  itemsTotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  cartText: string;
  receiptText: string;
  steps: string[];
}

export class OrderInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderInputError";
  }
}

const shippingOptions: Record<
  ShippingChoice,
  { label: string; rule: string; create: () => ShippingStrategy }
> = {
  standard: {
    label: "padrão",
    rule: "StandardShipping cobra a taxa fixa de 5,00",
    create: () => new StandardShipping(),
  },
  express: {
    label: "expresso",
    rule: "ExpressShipping cobra 15% do subtotal",
    create: () => new ExpressShipping(),
  },
  overnight: {
    label: "noturno",
    rule: "OvernightShipping cobra a taxa fixa de 25,00",
    create: () => new OvernightShipping(),
  },
};

const choiceByLabel: Record<string, ShippingChoice> = {
  padrão: "standard",
  expresso: "express",
  noturno: "overnight",
};

export function placeOrder(input: unknown): PlacedOrder {
  const request = parseOrder(input);
  const steps = buildSteps(request);
  const choice = shippingOptions[request.shipping];
  const cartBuilder = new ShoppingCartBuilder();
  const receiptBuilder = new OrderReceiptBuilder();

  applyOrder(cartBuilder, request, choice.create());
  applyOrder(receiptBuilder, request, choice.create());

  return present(
    "Compra personalizada",
    cartBuilder.getProduct(),
    receiptBuilder.getProduct().describe(),
    steps,
  );
}

export function placeSimplePurchase(): PlacedOrder {
  return placePreset(
    "Compra simples",
    (builder) => new CartDirector().constructSimplePurchase(builder),
    [
      "reset()",
      'setCustomer("Ana")',
      'addItem("Camiseta", 40, 2)',
      'setShipping("padrão", StandardShipping)',
      "getProduct()",
    ],
  );
}

export function placeGiftPurchase(): PlacedOrder {
  return placePreset(
    "Compra para presente",
    (builder) => new CartDirector().constructGiftPurchase(builder),
    [
      "reset()",
      'setCustomer("Ana")',
      'addItem("Camiseta", 40, 1)',
      'addItem("Caneca", 30, 1)',
      'setShipping("expresso", ExpressShipping)',
      'applyCoupon("BEMVINDO", 10)',
      "setGiftWrap(true)",
      "getProduct()",
    ],
  );
}

function placePreset(
  title: string,
  construct: (builder: CartBuilder) => void,
  steps: string[],
): PlacedOrder {
  const cartBuilder = new ShoppingCartBuilder();
  const receiptBuilder = new OrderReceiptBuilder();
  construct(cartBuilder);
  construct(receiptBuilder);
  return present(
    title,
    cartBuilder.getProduct(),
    receiptBuilder.getProduct().describe(),
    steps,
  );
}

function applyOrder(
  builder: CartBuilder,
  request: OrderRequest,
  strategy: ShippingStrategy,
): void {
  const choice = shippingOptions[request.shipping];
  builder.reset();
  builder.setCustomer(request.customer);
  for (const item of request.items) {
    builder.addItem(item.name, item.price, item.quantity);
  }
  builder.setShipping(choice.label, strategy);
  if (request.coupon) {
    builder.applyCoupon(request.coupon.code, request.coupon.discount);
  }
  if (request.giftWrap) builder.setGiftWrap(true);
}

function buildSteps(request: OrderRequest): string[] {
  const choice = shippingOptions[request.shipping];
  const steps = [
    "reset()",
    `setCustomer("${request.customer}")`,
    ...request.items.map(
      (item) => `addItem("${item.name}", ${item.price}, ${item.quantity})`,
    ),
    `setShipping("${choice.label}", ${choice.create().constructor.name})`,
  ];
  if (request.coupon) {
    steps.push(
      `applyCoupon("${request.coupon.code}", ${request.coupon.discount})`,
    );
  }
  if (request.giftWrap) steps.push("setGiftWrap(true)");
  steps.push("getProduct()");
  return steps;
}

function present(
  title: string,
  cart: ShoppingCart,
  receiptText: string,
  steps: string[],
): PlacedOrder {
  const shipping = choiceByLabel[cart.shippingLabel];
  if (!shipping) {
    throw new Error(`Frete desconhecido: ${cart.shippingLabel}`);
  }
  const choice = shippingOptions[shipping];
  return {
    title,
    customer: cart.customer,
    items: cart.items.map((item) => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    })),
    shipping,
    shippingLabel: cart.shippingLabel,
    shippingRule: choice.rule,
    coupon: cart.coupon
      ? { code: cart.coupon, discount: cart.discount }
      : null,
    giftWrap: cart.giftWrap,
    itemsTotal: cart.itemsTotal(),
    shippingCost: cart.shippingCost,
    discount: cart.discount,
    total: cart.total(),
    cartText: cart.describe(),
    receiptText,
    steps,
  };
}

function parseOrder(input: unknown): OrderRequest {
  if (!input || typeof input !== "object") {
    throw new OrderInputError("Informe os dados da compra.");
  }
  const body = input as Record<string, unknown>;
  const customer = readText(body.customer, "Informe o nome do cliente.");
  if (customer.length > 40) {
    throw new OrderInputError("O nome do cliente pode ter no máximo 40 caracteres.");
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new OrderInputError("Adicione pelo menos um item.");
  }
  if (body.items.length > 10) {
    throw new OrderInputError("A compra pode ter no máximo 10 itens.");
  }

  const shipping = body.shipping;
  if (shipping !== "standard" && shipping !== "express" && shipping !== "overnight") {
    throw new OrderInputError("Escolha o frete padrão, expresso ou noturno.");
  }

  return {
    customer,
    items: body.items.map(parseItem),
    shipping,
    coupon: parseCoupon(body.coupon),
    giftWrap: body.giftWrap === true,
  };
}

function parseItem(value: unknown): OrderItemInput {
  if (!value || typeof value !== "object") {
    throw new OrderInputError("Item inválido.");
  }
  const item = value as Record<string, unknown>;
  const name = readText(item.name, "Informe o nome do item.");
  if (name.length > 40) {
    throw new OrderInputError("O nome do item pode ter no máximo 40 caracteres.");
  }
  const price = readMoney(item.price, "Informe um preço válido.");
  const quantity = readQuantity(item.quantity);
  return { name, price, quantity };
}

function parseCoupon(
  value: unknown,
): { code: string; discount: number } | null {
  if (value == null) return null;
  if (typeof value !== "object") {
    throw new OrderInputError("Cupom inválido.");
  }
  const coupon = value as Record<string, unknown>;
  const code = typeof coupon.code === "string" ? coupon.code.trim() : "";
  const discount =
    coupon.discount == null || coupon.discount === ""
      ? 0
      : readMoney(coupon.discount, "Informe um desconto válido.");
  if (!code && discount === 0) return null;
  if (!code) throw new OrderInputError("Informe o código do cupom.");
  if (code.length > 20) {
    throw new OrderInputError("O código do cupom pode ter no máximo 20 caracteres.");
  }
  if (discount <= 0) {
    throw new OrderInputError("Informe o valor do desconto.");
  }
  return { code, discount };
}

function readText(value: unknown, message: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new OrderInputError(message);
  }
  return value.trim();
}

function readMoney(value: unknown, message: string): number {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount) || amount < 0 || amount > 100_000) {
    throw new OrderInputError(message);
  }
  return amount;
}

function readQuantity(value: unknown): number {
  const quantity = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    throw new OrderInputError("A quantidade precisa ser um inteiro de 1 a 99.");
  }
  return quantity;
}

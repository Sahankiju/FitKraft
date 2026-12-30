import { ordersRepository } from "../repositories/ordersRepository";
import type { CreateOrder } from "../zodSchema/orderSchema";
import { cartServices } from "./cartServices";
import { esewaService } from "./esewaServices";
import { khaltiService } from "./khaltiService";

// IMPORTANT: payments are stored in paisa. Keep 1 if your prices are stored in paisa,
// change to 100 if they are stored in rupees.
const PAISA_PER_PRICE_UNIT = 100;
const KHALTI_MIN_PAISA = 1000;

export class OrderError extends Error {
  constructor(message: string, public status: 400 | 404 | 409 | 502, public order_id?: string) {
    super(message);
  }
}

type Order = NonNullable<Awaited<ReturnType<typeof ordersRepository.findById>>>;

const env = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
};

const findOwn = async (userId: string, orderId: string) => {
  const order = await ordersRepository.findById(orderId);
  if (!order || order.user_id !== userId) throw new OrderError("Order not found", 404);
  return order;
};

// The only place an online order becomes "paid": we ask the gateway, not the browser.
const checkPayment = async (
  payment: NonNullable<Awaited<ReturnType<typeof ordersRepository.findPayment>>>
) => {
  if (payment.status === "Completed") {
    await ordersRepository.markPaid(payment.order_id);
    return "Completed";
  }

  // eSewa payment IDs start with "es-"
  const result = payment.pidx.startsWith("es-")
    ? await esewaService.lookup(payment.pidx, payment.amount)
    : await khaltiService.lookup(payment.pidx);

  const status =
    result.status === "Completed" && result.total_amount !== payment.amount
      ? "Amount mismatch"
      : result.status;

  await ordersRepository.updatePayment(payment.id, status, result.transaction_id);
  if (status === "Completed") await ordersRepository.markPaid(payment.order_id);
  return status;
};

const startKhalti = async (order: Order) => {
  const amount = order.total_amount * PAISA_PER_PRICE_UNIT;
  try {
    const { pidx, payment_url } = await khaltiService.initiate({
      return_url: `${env("API_URL")}/payments/khalti/callback`,
      website_url: env("WEBSITE_URL"),
      amount,
      purchase_order_id: order.id,
      purchase_order_name: `Order ${order.id.slice(0, 8)}`,
    });
    await ordersRepository.createPayment({ order_id: order.id, pidx, payment_url, amount });
    return payment_url;
  } catch (error) {
    console.error(error);
    // The order is saved, so the customer can retry with POST /orders/:id/pay
    throw new OrderError("Could not start the Khalti payment", 502, order.id);
  }
};

const startEsewa = async (order: Order) => {
  const amount = order.total_amount * PAISA_PER_PRICE_UNIT;
  try {
    const pidx = `es-${crypto.randomUUID()}`;
    const payment_url = `${env("API_URL")}/payments/esewa/redirect/${pidx}`;
    await ordersRepository.createPayment({ order_id: order.id, pidx, payment_url, amount });
    return payment_url;
  } catch (error) {
    console.error(error);
    throw new OrderError("Could not start the eSewa payment", 502, order.id);
  }
};

export const orderServices = {
  create: async (userId: string, data: CreateOrder) => {
    const cart = await cartServices.getCart(userId);
    if (cart.items.length === 0) throw new OrderError("Your cart is empty", 409);
    if (cart.items.some((i) => !i.is_available)) {
      throw new OrderError("Remove unavailable items from your cart first", 409);
    }
    if (
      data.payment_method === "khalti" &&
      cart.subtotal * PAISA_PER_PRICE_UNIT < KHALTI_MIN_PAISA
    ) {
      throw new OrderError("Khalti needs a total of at least Rs. 10", 400);
    }

    const order = await ordersRepository.createFromCart(
      userId,
      { ...data, status: data.payment_method === "cod" ? "confirmed" : "pending_payment" },
      cart.items.map((i) => ({
        cart_item_id: i.id,
        product_id: i.product_id,
        quantity: i.quantity,
        unit_price: i.unit_price,
        sub_total: i.line_total,
        measurement_profile_id: i.measurement_profile_id,
        selected_customisation: i.selected_customisation,
        note: i.note,
      }))
    );
    if (!order) throw new OrderError("Your cart changed, please try again", 409);

    let payment_url: string | null = null;
    if (data.payment_method === "khalti") payment_url = await startKhalti(order);
    if (data.payment_method === "esewa") payment_url = await startEsewa(order);
    return { order, payment_url };
  },

  list: async (userId: string) => {
    const rows = await ordersRepository.list(userId);
    const items = await ordersRepository.getItemNames(rows.map((o) => o.id));

    return rows.map((o) => ({
      ...o,
      product_names: items
        .filter((i) => i.order_id === o.id)
        .map((i) => i.name ?? "Deleted product"),
    }));
  },

  get: async (userId: string, orderId: string) => {
    const order = await findOwn(userId, orderId);
    return { ...order, items: await ordersRepository.getItems(order.id) };
  },

  // Checks every attempt that is still open. Use it if the customer never came back.
  verify: async (userId: string, orderId: string) => {
    const order = await findOwn(userId, orderId);
    if (order.payment_status !== "paid") {
      for (const payment of await ordersRepository.getPayments(order.id)) {
        if (["Initiated", "Pending", "Completed"].includes(payment.status)) {
          await checkPayment(payment);
        }
      }
    }
    return findOwn(userId, orderId);
  },

  pay: async (userId: string, orderId: string) => {
    const order = await orderServices.verify(userId, orderId);
    if (order.payment_method === "cod") {
      throw new OrderError("This is not an online payment order", 409);
    }
    if (order.payment_status === "paid") throw new OrderError("Order is already paid", 409);

    // Reuse an open link, so the customer cannot end up paying two of them.
    const open = (await ordersRepository.getPayments(order.id)).find((p) =>
      ["Initiated", "Pending"].includes(p.status)
    );
    if (open) return { payment_url: open.payment_url };

    const start = order.payment_method === "esewa" ? startEsewa : startKhalti;
    return { payment_url: await start(order) };
  },

  handleCallback: async (pidx: string) => {
    const payment = await ordersRepository.findPayment(pidx);
    if (!payment) throw new OrderError("Payment not found", 404);
    return { order_id: payment.order_id, status: await checkPayment(payment) };
  },

  listAllForAdmin: () => ordersRepository.listAll(),

  listStages: () => ordersRepository.listStages(),

  updateFulfillment: async (orderId: string, status: string) => {
    const stages = await ordersRepository.listStages();
    if (!stages.some((s) => s.key === status)) throw new OrderError("Unknown stage", 400);

    const existing = await ordersRepository.findById(orderId);
    if (existing && existing.status !== "confirmed" && status !== "received") {
      throw new OrderError("This order hasn't been paid yet", 409);
    }

    const order = await ordersRepository.updateFulfillment(orderId, status);
    if (!order) throw new OrderError("Order not found", 404);
    return order;
  },

  delete: async (userId: string, orderId: string) => {
    // Checks with the payment gateway first, in case the customer has just paid
    const order = await orderServices.verify(userId, orderId);
    const [deleted] = await ordersRepository.delete(order.id);
    if (!deleted) throw new OrderError("Paid or in-progress orders can't be deleted", 409);
  },
};
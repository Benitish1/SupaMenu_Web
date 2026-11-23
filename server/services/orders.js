import { MenuItem } from "../models/menuItem.js";
import { Order, validateOrder, nextOrderCode } from "../models/order.js";

export class OrderError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

/**
 * Validates an incoming order against the restaurant's live menu and creates it.
 * Prices always come from the database — never from the client.
 */
export async function createOrder(restaurant, body) {
  const { error, value } = validateOrder(body);
  if (error) throw new OrderError(error.details[0].message.replace(/"/g, ""));

  if (value.type === "delivery" && !restaurant.offersDelivery)
    throw new OrderError(`${restaurant.name} doesn't offer delivery.`);

  const ids = value.items.map((i) => i.item);
  const menu = await MenuItem.find({ _id: { $in: ids }, restaurant: restaurant._id });
  const byId = new Map(menu.map((m) => [String(m._id), m]));

  const items = value.items.map(({ item, qty }) => {
    const m = byId.get(item);
    if (!m) throw new OrderError("One of the dishes in your order is no longer on the menu.");
    if (!m.available) throw new OrderError(`${m.name} is unavailable right now.`);
    return { item: m._id, name: m.name, price: m.price, qty };
  });

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  return Order.create({
    ...value,
    restaurant: restaurant._id,
    code: await nextOrderCode(),
    items,
    total,
  });
}

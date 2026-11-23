import mongoose from "mongoose";
import Joi from "joi";

export const ORDER_STATUSES = ["pending", "preparing", "ready", "completed", "cancelled"];
export const ORDER_TYPES = ["dine-in", "takeaway", "delivery"];
export const PAYMENT_METHODS = ["cash", "momo", "card"];

const orderSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    code: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
    },
    type: { type: String, enum: ORDER_TYPES, default: "dine-in" },
    table: { type: String, default: "" },
    address: { type: String, default: "" },
    items: [
      {
        item: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" },
        name: String,
        price: Number,
        qty: Number,
      },
    ],
    total: { type: Number, required: true },
    status: { type: String, enum: ORDER_STATUSES, default: "pending", index: true },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: "cash" },
    paid: { type: Boolean, default: false },
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Order = mongoose.model("Order", orderSchema);

export function validateOrder(body) {
  return Joi.object({
    customer: Joi.object({
      name: Joi.string().min(2).max(60).required().label("Name"),
      phone: Joi.string().min(9).max(20).required().label("Phone"),
    }).required(),
    type: Joi.string().valid(...ORDER_TYPES).required(),
    table: Joi.when("type", { is: "dine-in", then: Joi.string().min(1).max(10).required().label("Table"), otherwise: Joi.string().allow("") }),
    address: Joi.when("type", { is: "delivery", then: Joi.string().min(4).max(200).required().label("Delivery address"), otherwise: Joi.string().allow("") }),
    items: Joi.array()
      .items(Joi.object({ item: Joi.string().hex().length(24).required(), qty: Joi.number().integer().min(1).max(50).required() }))
      .min(1)
      .required()
      .label("Items"),
    paymentMethod: Joi.string().valid(...PAYMENT_METHODS).default("cash"),
    note: Joi.string().allow("").max(300),
  }).validate(body, { stripUnknown: true });
}

export async function nextOrderCode() {
  // Short, human-friendly, collision-checked code like SM-4821
  for (;;) {
    const code = `SM-${Math.floor(10000 + Math.random() * 90000)}`;
    // eslint-disable-next-line no-await-in-loop
    if (!(await Order.exists({ code }))) return code;
  }
}

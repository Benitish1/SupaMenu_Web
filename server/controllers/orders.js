import express from "express";
import mongoose from "mongoose";
import { Order, ORDER_STATUSES } from "../models/order.js";
import { requireAuth, requireRestaurant, asyncHandler } from "../middlewares/auth.js";
import { createOrder } from "../services/orders.js";

const router = express.Router();
router.use(requireAuth, requireRestaurant);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { status, q } = req.query;
    const filter = { restaurant: req.restaurant._id };
    if (status === "active") filter.status = { $in: ["pending", "preparing", "ready"] };
    else if (ORDER_STATUSES.includes(status)) filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(String(q)), "i");
      filter.$or = [{ code: rx }, { "customer.name": rx }, { "customer.phone": rx }, { table: rx }];
    }
    const limit = Math.min(Number(req.query.limit) || 100, 300);
    const [orders, counts] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).limit(limit),
      Order.aggregate([{ $match: { restaurant: req.restaurant._id } }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
    ]);
    res.json({ orders, counts: Object.fromEntries(counts.map((c) => [c._id, c.n])) });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    res.status(201).json(await createOrder(req.restaurant, req.body));
  })
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Order not found." });
    const order = await Order.findOne({ _id: req.params.id, restaurant: req.restaurant._id });
    if (!order) return res.status(404).json({ message: "Order not found." });

    const { status, paid } = req.body;
    if (status !== undefined) {
      if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ message: "Unknown status." });
      order.status = status;
    }
    if (typeof paid === "boolean") order.paid = paid;
    await order.save();
    res.json(order);
  })
);

export default router;

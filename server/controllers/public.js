import express from "express";
import { Restaurant } from "../models/restaurant.js";
import { MenuItem } from "../models/menuItem.js";
import { Order } from "../models/order.js";
import { asyncHandler } from "../middlewares/auth.js";
import { createOrder } from "../services/orders.js";

const router = express.Router();
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PUBLIC_FIELDS = "-owner -__v";

router.get(
  "/restaurants",
  asyncHandler(async (req, res) => {
    const { q, type, cuisine } = req.query;
    const filter = {};
    if (type) filter.type = String(type);
    if (cuisine) filter.cuisine = String(cuisine);
    if (q) {
      const rx = new RegExp(escapeRegex(String(q)), "i");
      filter.$or = [{ name: rx }, { cuisine: rx }, { city: rx }, { tagline: rx }];
    }
    const restaurants = await Restaurant.find(filter).select(PUBLIC_FIELDS).sort({ rating: -1, createdAt: 1 }).lean();
    const stats = await MenuItem.aggregate([
      { $match: { restaurant: { $in: restaurants.map((r) => r._id) }, available: true } },
      { $group: { _id: "$restaurant", items: { $sum: 1 }, minPrice: { $min: "$price" } } },
    ]);
    const byId = new Map(stats.map((s) => [String(s._id), s]));
    res.json(
      restaurants.map((r) => ({ ...r, menuCount: byId.get(String(r._id))?.items || 0, minPrice: byId.get(String(r._id))?.minPrice || 0 }))
    );
  })
);

router.get(
  "/restaurants/:slug",
  asyncHandler(async (req, res) => {
    const restaurant = await Restaurant.findOne({ slug: req.params.slug }).select(PUBLIC_FIELDS);
    if (!restaurant) return res.status(404).json({ message: "We couldn't find that restaurant." });
    const menu = await MenuItem.find({ restaurant: restaurant._id }).sort({ featured: -1, category: 1, name: 1 });
    res.json({ restaurant, menu });
  })
);

router.get(
  "/featured",
  asyncHandler(async (req, res) => {
    const items = await MenuItem.find({ featured: true, available: true, image: { $ne: "" } })
      .populate("restaurant", "name slug")
      .limit(8);
    res.json(items.filter((i) => i.restaurant));
  })
);

router.post(
  "/restaurants/:slug/orders",
  asyncHandler(async (req, res) => {
    const restaurant = await Restaurant.findOne({ slug: req.params.slug });
    if (!restaurant) return res.status(404).json({ message: "We couldn't find that restaurant." });
    if (!restaurant.acceptingOrders)
      return res.status(409).json({ message: `${restaurant.name} isn't taking orders right now. Please try again later.` });
    const order = await createOrder(restaurant, req.body);
    res.status(201).json({ code: order.code, total: order.total, status: order.status });
  })
);

router.get(
  "/orders/:code",
  asyncHandler(async (req, res) => {
    const order = await Order.findOne({ code: String(req.params.code).toUpperCase() }).populate("restaurant", "name slug phone address coverImage");
    if (!order) return res.status(404).json({ message: "No order found with that code." });
    res.json({
      code: order.code,
      status: order.status,
      type: order.type,
      table: order.table,
      items: order.items,
      total: order.total,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      customerName: order.customer.name.split(" ")[0],
      restaurant: order.restaurant,
    });
  })
);

export default router;

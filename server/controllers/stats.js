import express from "express";
import { Order } from "../models/order.js";
import { MenuItem } from "../models/menuItem.js";
import { requireAuth, requireRestaurant, asyncHandler } from "../middlewares/auth.js";

const router = express.Router();
router.use(requireAuth, requireRestaurant);

const startOfDay = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const DAY = 86_400_000;
// Day buckets use the server's timezone so they line up with startOfDay()
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

router.get(
  "/overview",
  asyncHandler(async (req, res) => {
    const rid = req.restaurant._id;
    const days = Math.min(Math.max(Number(req.query.days) || 7, 7), 30);
    const today = startOfDay();
    const from = new Date(today.getTime() - (days - 1) * DAY);
    const yesterday = new Date(today.getTime() - DAY);
    const notCancelled = { restaurant: rid, status: { $ne: "cancelled" } };

    const [daily, todayAgg, yesterdayAgg, active, topItems, byType, recent, menuCount, statusAgg] = await Promise.all([
      Order.aggregate([
        { $match: { ...notCancelled, createdAt: { $gte: from } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: TZ } },
            revenue: { $sum: "$total" },
            orders: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([{ $match: { ...notCancelled, createdAt: { $gte: today } } }, { $group: { _id: null, revenue: { $sum: "$total" }, orders: { $sum: 1 } } }]),
      Order.aggregate([{ $match: { ...notCancelled, createdAt: { $gte: yesterday, $lt: today } } }, { $group: { _id: null, revenue: { $sum: "$total" }, orders: { $sum: 1 } } }]),
      Order.countDocuments({ restaurant: rid, status: { $in: ["pending", "preparing", "ready"] } }),
      Order.aggregate([
        { $match: { ...notCancelled, createdAt: { $gte: new Date(today.getTime() - 29 * DAY) } } },
        { $unwind: "$items" },
        { $group: { _id: "$items.name", qty: { $sum: "$items.qty" }, revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } } } },
        { $sort: { qty: -1 } },
        { $limit: 5 },
      ]),
      Order.aggregate([{ $match: { ...notCancelled, createdAt: { $gte: from } } }, { $group: { _id: "$type", n: { $sum: 1 } } }]),
      Order.find({ restaurant: rid }).sort({ createdAt: -1 }).limit(6),
      MenuItem.countDocuments({ restaurant: rid }),
      Order.aggregate([{ $match: { restaurant: rid, createdAt: { $gte: from } } }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
    ]);

    // Fill in missing days so the chart has a continuous axis
    const map = new Map(daily.map((d) => [d._id, d]));
    const series = Array.from({ length: days }, (_, i) => {
      const d = new Date(from.getTime() + i * DAY);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      return { date: key, revenue: map.get(key)?.revenue || 0, orders: map.get(key)?.orders || 0 };
    });

    const t = todayAgg[0] || { revenue: 0, orders: 0 };
    const y = yesterdayAgg[0] || { revenue: 0, orders: 0 };
    const periodRevenue = series.reduce((s, d) => s + d.revenue, 0);
    const periodOrders = series.reduce((s, d) => s + d.orders, 0);

    res.json({
      today: { revenue: t.revenue, orders: t.orders, avgOrder: t.orders ? Math.round(t.revenue / t.orders) : 0 },
      yesterday: { revenue: y.revenue, orders: y.orders },
      period: { days, revenue: periodRevenue, orders: periodOrders, avgOrder: periodOrders ? Math.round(periodRevenue / periodOrders) : 0 },
      active,
      menuCount,
      series,
      topItems: topItems.map((i) => ({ name: i._id, qty: i.qty, revenue: i.revenue })),
      byType: Object.fromEntries(byType.map((b) => [b._id, b.n])),
      byStatus: Object.fromEntries(statusAgg.map((b) => [b._id, b.n])),
      recent,
    });
  })
);

router.get(
  "/customers",
  asyncHandler(async (req, res) => {
    const customers = await Order.aggregate([
      { $match: { restaurant: req.restaurant._id, status: { $ne: "cancelled" } } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$customer.phone",
          name: { $first: "$customer.name" },
          orders: { $sum: 1 },
          spent: { $sum: "$total" },
          lastOrder: { $first: "$createdAt" },
          firstOrder: { $last: "$createdAt" },
          types: { $addToSet: "$type" },
        },
      },
      { $sort: { spent: -1 } },
      { $limit: 500 },
    ]);
    res.json(customers.map(({ _id, ...c }) => ({ phone: _id, ...c })));
  })
);

export default router;

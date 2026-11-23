import express from "express";
import { Restaurant, validateRestaurant, uniqueSlug, RESTAURANT_TYPES, CUISINES } from "../models/restaurant.js";
import { MENU_CATEGORIES } from "../models/menuItem.js";
import { requireAuth, requireRestaurant, asyncHandler } from "../middlewares/auth.js";

const router = express.Router();

router.get("/options", (req, res) => res.json({ types: RESTAURANT_TYPES, cuisines: CUISINES, categories: MENU_CATEGORIES }));

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(await Restaurant.findOne({ owner: req.user._id }));
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    if (await Restaurant.exists({ owner: req.user._id }))
      return res.status(409).json({ message: "You already have a restaurant. Edit it instead." });
    const { error, value } = validateRestaurant(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message.replace(/"/g, "") });

    const restaurant = await Restaurant.create({
      ...value,
      owner: req.user._id,
      email: value.email || req.user.email,
      slug: await uniqueSlug(value.name),
    });
    res.status(201).json(restaurant);
  })
);

router.put(
  "/",
  requireRestaurant,
  asyncHandler(async (req, res) => {
    const { error, value } = validateRestaurant(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message.replace(/"/g, "") });
    const r = req.restaurant;
    if (value.name !== r.name) r.slug = await uniqueSlug(value.name, r._id);
    Object.assign(r, value);
    await r.save();
    res.json(r);
  })
);

router.patch(
  "/accepting",
  requireRestaurant,
  asyncHandler(async (req, res) => {
    req.restaurant.acceptingOrders = !!req.body.acceptingOrders;
    await req.restaurant.save();
    res.json(req.restaurant);
  })
);

export default router;

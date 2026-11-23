import express from "express";
import mongoose from "mongoose";
import { MenuItem, validateMenuItem } from "../models/menuItem.js";
import { requireAuth, requireRestaurant, asyncHandler } from "../middlewares/auth.js";

const router = express.Router();
router.use(requireAuth, requireRestaurant);

const findOwn = (req) =>
  mongoose.isValidObjectId(req.params.id)
    ? MenuItem.findOne({ _id: req.params.id, restaurant: req.restaurant._id })
    : null;
const notFound = (res) => res.status(404).json({ message: "Menu item not found." });

router.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(await MenuItem.find({ restaurant: req.restaurant._id }).sort({ category: 1, name: 1 }));
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { error, value } = validateMenuItem(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message.replace(/"/g, "") });
    res.status(201).json(await MenuItem.create({ ...value, restaurant: req.restaurant._id }));
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const item = await findOwn(req);
    if (!item) return notFound(res);
    const { error, value } = validateMenuItem(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message.replace(/"/g, "") });
    Object.assign(item, value);
    await item.save();
    res.json(item);
  })
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const item = await findOwn(req);
    if (!item) return notFound(res);
    if (typeof req.body.available === "boolean") item.available = req.body.available;
    if (typeof req.body.featured === "boolean") item.featured = req.body.featured;
    await item.save();
    res.json(item);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const item = await findOwn(req);
    if (!item) return notFound(res);
    await item.deleteOne();
    res.json({ message: "Deleted." });
  })
);

export default router;

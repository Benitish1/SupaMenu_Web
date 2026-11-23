import mongoose from "mongoose";
import Joi from "joi";

export const MENU_CATEGORIES = ["Starters", "Mains", "Grill", "Desserts", "Drinks", "Cocktails", "Sides"];

const menuItemSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, default: "Mains" },
    image: { type: String, default: "" },
    available: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    prepMinutes: { type: Number, default: 15 },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const MenuItem = mongoose.model("MenuItem", menuItemSchema);

export function validateMenuItem(body) {
  return Joi.object({
    name: Joi.string().min(2).max(80).required().label("Name"),
    description: Joi.string().allow("").max(400).label("Description"),
    price: Joi.number().min(0).max(10_000_000).required().label("Price"),
    category: Joi.string().max(40).required().label("Category"),
    image: Joi.string().allow("").max(3_000_000).label("Image"),
    available: Joi.boolean(),
    featured: Joi.boolean(),
    prepMinutes: Joi.number().integer().min(0).max(240),
    tags: Joi.array().items(Joi.string().max(24)).max(6),
  }).validate(body, { stripUnknown: true });
}

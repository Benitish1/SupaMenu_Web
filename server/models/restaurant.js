import mongoose from "mongoose";
import Joi from "joi";

export const RESTAURANT_TYPES = ["Restaurant", "Hotel", "Lodge", "Café", "Lounge", "Pub"];
export const CUISINES = ["African", "Rwandan", "Continental", "French", "Italian", "Asian", "Fusion", "Grill", "Seafood", "Vegetarian"];

const restaurantSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    type: { type: String, enum: RESTAURANT_TYPES, default: "Restaurant" },
    cuisine: { type: String, default: "Continental" },
    tagline: { type: String, default: "" },
    description: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "Kigali" },
    openTime: { type: String, default: "08:00" },
    closeTime: { type: String, default: "22:00" },
    coverImage: { type: String, default: "" },
    priceLevel: { type: Number, min: 1, max: 4, default: 3 },
    tables: { type: Number, min: 0, default: 12 },
    acceptingOrders: { type: Boolean, default: true },
    offersDelivery: { type: Boolean, default: true },
    rating: { type: Number, default: 4.7 },
  },
  { timestamps: true }
);

export const Restaurant = mongoose.model("Restaurant", restaurantSchema);

const time = Joi.string().pattern(/^\d{2}:\d{2}$/).message("Times must look like 08:00");

export function validateRestaurant(body) {
  return Joi.object({
    name: Joi.string().min(2).max(80).required().label("Restaurant name"),
    type: Joi.string().valid(...RESTAURANT_TYPES).required().label("Type"),
    cuisine: Joi.string().max(40).required().label("Cuisine"),
    tagline: Joi.string().allow("").max(120).label("Tagline"),
    description: Joi.string().allow("").max(1000).label("Description"),
    phone: Joi.string().allow("").max(20).label("Phone"),
    email: Joi.string().allow("").email().label("Email"),
    address: Joi.string().allow("").max(160).label("Address"),
    city: Joi.string().allow("").max(60).label("City"),
    openTime: time.required(),
    closeTime: time.required(),
    coverImage: Joi.string().allow("").max(3_000_000).label("Cover image"),
    priceLevel: Joi.number().integer().min(1).max(4),
    tables: Joi.number().integer().min(0).max(500),
    acceptingOrders: Joi.boolean(),
    offersDelivery: Joi.boolean(),
  }).validate(body, { stripUnknown: true });
}

export function slugify(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50) || "restaurant";
}

export async function uniqueSlug(name, excludeId) {
  const base = slugify(name);
  let slug = base;
  let n = 2;
  // eslint-disable-next-line no-await-in-loop
  while (await Restaurant.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

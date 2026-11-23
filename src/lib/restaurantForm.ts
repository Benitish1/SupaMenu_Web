import type { Restaurant } from "./types";

export type RestaurantForm = Pick<
  Restaurant,
  "name" | "type" | "cuisine" | "tagline" | "description" | "phone" | "email" | "address" | "city" | "openTime" | "closeTime" | "coverImage" | "priceLevel" | "tables" | "acceptingOrders" | "offersDelivery"
>;

export const TYPES = ["Restaurant", "Hotel", "Lodge", "Café", "Lounge", "Pub"];
export const CUISINES = ["African", "Rwandan", "Continental", "French", "Italian", "Asian", "Fusion", "Grill", "Seafood", "Vegetarian"];

export const emptyRestaurant = (): RestaurantForm => ({
  name: "",
  type: "Restaurant",
  cuisine: "Continental",
  tagline: "",
  description: "",
  phone: "",
  email: "",
  address: "",
  city: "Kigali",
  openTime: "08:00",
  closeTime: "22:00",
  coverImage: "",
  priceLevel: 3,
  tables: 12,
  acceptingOrders: true,
  offersDelivery: true,
});

export const toForm = (r: Restaurant): RestaurantForm => {
  const base = emptyRestaurant();
  return Object.fromEntries(Object.keys(base).map((k) => [k, r[k as keyof RestaurantForm] ?? base[k as keyof RestaurantForm]])) as unknown as RestaurantForm;
};

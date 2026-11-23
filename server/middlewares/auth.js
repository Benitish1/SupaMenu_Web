import jwt from "jsonwebtoken";
import { User, JWT_SECRET } from "../models/user.js";
import { Restaurant } from "../models/restaurant.js";

/** Requires a valid JWT (Authorization: Bearer <token> or x-auth-token). Sets req.user. */
export async function requireAuth(req, res, next) {
  const header = req.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : req.header("x-auth-token");
  if (!token) return res.status(401).json({ message: "Please sign in to continue." });
  try {
    const { _id } = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(_id);
    if (!user) return res.status(401).json({ message: "Your session has expired. Please sign in again." });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }
}

/** Must run after requireAuth. Sets req.restaurant or 404s if the owner hasn't created one yet. */
export async function requireRestaurant(req, res, next) {
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  if (!restaurant) return res.status(404).json({ message: "Set up your restaurant first.", code: "NO_RESTAURANT" });
  req.restaurant = restaurant;
  next();
}

/** Wraps async handlers so thrown errors reach the error middleware. */
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

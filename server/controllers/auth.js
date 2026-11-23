import express from "express";
import bcrypt from "bcryptjs";
import Joi from "joi";
import { User, validateRegister, validateProfile } from "../models/user.js";
import { Restaurant } from "../models/restaurant.js";
import { requireAuth, asyncHandler } from "../middlewares/auth.js";

const router = express.Router();

const session = async (user) => ({
  token: user.generateAuthToken(),
  user: user.toPublic(),
  restaurant: await Restaurant.findOne({ owner: user._id }),
});

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { error, value } = validateRegister(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message.replace(/"/g, "") });

    if (await User.exists({ email: value.email.toLowerCase() }))
      return res.status(409).json({ message: "An account with this email already exists." });

    const user = new User(value);
    user.password = await bcrypt.hash(value.password, 10);
    await user.save();
    res.status(201).json(await session(user));
  })
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { error, value } = Joi.object({
      email: Joi.string().email().required().label("Email"),
      password: Joi.string().required().label("Password"),
    }).validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message.replace(/"/g, "") });

    const user = await User.findOne({ email: value.email.toLowerCase() });
    if (!user || !(await bcrypt.compare(value.password, user.password)))
      return res.status(400).json({ message: "Invalid email or password." });

    res.json(await session(user));
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user.toPublic(), restaurant: await Restaurant.findOne({ owner: req.user._id }) });
  })
);

router.put(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { error, value } = validateProfile(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message.replace(/"/g, "") });
    Object.assign(req.user, value);
    await req.user.save();
    res.json({ user: req.user.toPublic() });
  })
);

router.put(
  "/password",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { error, value } = Joi.object({
      currentPassword: Joi.string().required().label("Current password"),
      newPassword: Joi.string().min(6).max(128).required().label("New password"),
    }).validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message.replace(/"/g, "") });

    if (!(await bcrypt.compare(value.currentPassword, req.user.password)))
      return res.status(400).json({ message: "Your current password is incorrect." });
    req.user.password = await bcrypt.hash(value.newPassword, 10);
    await req.user.save();
    res.json({ message: "Password updated." });
  })
);

export default router;

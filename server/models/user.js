import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Joi from "joi";

export const JWT_SECRET = process.env.JWT_SECRET || "supamenu-dev-secret-change-me";

const userSchema = new mongoose.Schema(
  {
    fname: { type: String, required: true, trim: true },
    lname: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    avatar: { type: String, default: "" },
  },
  { timestamps: true }
);

userSchema.methods.generateAuthToken = function () {
  return jwt.sign({ _id: this._id }, JWT_SECRET, { expiresIn: "7d" });
};

userSchema.methods.toPublic = function () {
  return {
    _id: this._id,
    fname: this.fname,
    lname: this.lname,
    email: this.email,
    phone: this.phone,
    avatar: this.avatar,
  };
};

export const User = mongoose.model("User", userSchema);

export function validateRegister(body) {
  return Joi.object({
    fname: Joi.string().min(2).max(40).required().label("First name"),
    lname: Joi.string().min(2).max(40).required().label("Last name"),
    email: Joi.string().email().max(255).required().label("Email"),
    phone: Joi.string().allow("").max(20).label("Phone"),
    password: Joi.string().min(6).max(128).required().label("Password"),
  }).validate(body);
}

export function validateProfile(body) {
  return Joi.object({
    fname: Joi.string().min(2).max(40).required().label("First name"),
    lname: Joi.string().min(2).max(40).required().label("Last name"),
    phone: Joi.string().allow("").max(20).label("Phone"),
    avatar: Joi.string().allow("").max(2_000_000).label("Photo"),
  }).validate(body);
}

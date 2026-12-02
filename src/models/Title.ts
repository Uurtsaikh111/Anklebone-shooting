import mongoose, { Schema, models, model } from "mongoose";
const TitleSchema = new Schema({
  name: { type: String, required: true, trim: true, unique: true },
  rankOrder: { type: Number, required: true, min: 1 },
  description: { type: String, default: "" },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
export const Title = models.Title || model("Title", TitleSchema);

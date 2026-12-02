import mongoose, { Schema, models, model } from "mongoose";
const CompetitionSchema = new Schema({
  name: { type: String, required: true, trim: true },
  year: { type: Number, required: true, min: 1900 },
  date: { type: Date, default: null },
  location: { type: String, default: "" },
  format: { type: String, enum: ["individual", "team", "mixed"], default: "individual" },
  description: { type: String, maxlength: 3000, default: "" },
  status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
}, { timestamps: true });
export const Competition = models.Competition || model("Competition", CompetitionSchema);

import mongoose, { Schema, models, model } from "mongoose";
const ArcherSchema = new Schema({
  photo: { type: String },
  familyName: { type: String, required: true, trim: true },
  givenName: { type: String, required: true, trim: true },
  title: { type: String, default: "", trim: true },
  titleAwardedAt: { type: Date, default: null },
  team: { type: Schema.Types.ObjectId, ref: "Team", default: null },
  aimag: { type: String, default: "" },
  sum: { type: String, default: "" },
  yearsShooting: { type: Number, min: 0, default: 0 },
  bio: { type: String, maxlength: 3000, default: "" },
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });
export const Archer = models.Archer || model("Archer", ArcherSchema);

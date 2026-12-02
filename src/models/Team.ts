import mongoose, { Schema, models, model } from "mongoose";
const TeamSchema = new Schema({
  name: { type: String, required: true, trim: true, unique: true },
  foundedYear: { type: Number, min: 1900, default: null },
  captain: { type: Schema.Types.ObjectId, ref: "Archer", default: null },
  sponsorCompany: { type: String, trim: true, maxlength: 200, default: "" },
  members: [{ type: Schema.Types.ObjectId, ref: "Archer" }],
  aimag: { type: String, default: "" },
  description: { type: String, maxlength: 3000, default: "" },
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });
export const Team = models.Team || model("Team", TeamSchema);

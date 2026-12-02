import mongoose, { Schema, models, model } from "mongoose";
const ResultSchema = new Schema({
  competition: { type: Schema.Types.ObjectId, ref: "Competition", required: true },
  category: { type: String, enum: ["individual", "team"], required: true },
  archer: { type: Schema.Types.ObjectId, ref: "Archer", default: null },
  team: { type: Schema.Types.ObjectId, ref: "Team", default: null },
  teamNameSnapshot: { type: String, default: "" },
  lineupSnapshot: [{ archerId: Schema.Types.ObjectId, displayName: String }],
  placement: { type: Number, required: true, min: 1 },
  award: { type: String, default: "" },
  points: { type: Number, min: 0, default: 0 },
  verificationStatus: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
  verifiedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  verifiedAt: { type: Date, default: null },
}, { timestamps: true });
export const Result = models.Result || model("Result", ResultSchema);

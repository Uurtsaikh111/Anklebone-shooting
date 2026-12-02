import mongoose, { Schema, models, model } from "mongoose";
const AuditLogSchema = new Schema({
  actor: { type: Schema.Types.ObjectId, ref: "User", required: true },
  actorEmail: { type: String, required: true },
  action: { type: String, required: true },
  entityType: { type: String, required: true },
  entityId: { type: String, default: "" },
  summary: { type: String, required: true },
  changes: { type: Schema.Types.Mixed, default: null },
  ipAddress: { type: String, default: "" },
}, { timestamps: true });
AuditLogSchema.index({ createdAt: -1 });
export const AuditLog = models.AuditLog || model("AuditLog", AuditLogSchema);

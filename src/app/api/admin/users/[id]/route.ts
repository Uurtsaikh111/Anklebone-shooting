import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getActiveUser } from "@/lib/auth";
import { User } from "@/models/User";
import { AuditLog } from "@/models/AuditLog";

const schema = z.object({ isActive: z.boolean() });
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const actor = await getActiveUser();
  if (!actor || actor.role !== "super_admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const { id } = await ctx.params;
    const { isActive } = schema.parse(await req.json());
    await connectDB();
    const target = await User.findById(id);
    if (!target) return NextResponse.json({ error: "Хэрэглэгч олдсонгүй." }, { status: 404 });
    if (target.role === "super_admin") return NextResponse.json({ error: "Super Admin эрхийг энэ хэсгээс өөрчлөхгүй." }, { status: 403 });
    target.isActive = isActive;
    await target.save();
    await AuditLog.create({
      actor: actor.id, actorEmail: actor.email, action: isActive ? "user.activated" : "user.deactivated",
      entityType: "User", entityId: id, summary: `${target.email} эрх ${isActive ? "идэвхжүүлэв" : "идэвхгүй болгов"}`,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Хүсэлтийг боловсруулах боломжгүй байна." }, { status: 400 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getActiveUser } from "@/lib/auth";
import { User } from "@/models/User";
import { AuditLog } from "@/models/AuditLog";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().email().max(254),
  password: z.string().min(12).max(200),
  role: z.enum(["admin"]), // Public API can never create another Super Admin.
});

export async function GET() {
  const actor = await getActiveUser();
  if (!actor || actor.role !== "super_admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await connectDB();
  const users = await User.find({}, "name email role isActive createdAt lastLoginAt").sort({ createdAt: -1 }).lean();
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const actor = await getActiveUser();
  if (!actor || actor.role !== "super_admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const data = schema.parse(await req.json());
    await connectDB();
    const email = data.email.toLowerCase();
    if (await User.exists({ email })) return NextResponse.json({ error: "Энэ имэйл бүртгэлтэй байна." }, { status: 409 });
    const created = await User.create({
      name: data.name, email, passwordHash: await bcrypt.hash(data.password, 12),
      role: "admin", createdBy: actor.id,
    });
    await AuditLog.create({
      actor: actor.id, actorEmail: actor.email, action: "user.created",
      entityType: "User", entityId: String(created._id), summary: `Admin эрх үүсгэв: ${email}`,
    });
    return NextResponse.json({ ok: true, id: String(created._id) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Мэдээлэл буруу эсвэл хадгалах үед алдаа гарлаа." }, { status: 400 });
  }
}

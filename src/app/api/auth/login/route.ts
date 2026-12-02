import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { createSession } from "@/lib/auth";

const schema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) });
// Basic per-process throttle. Use a shared Redis/database limiter for multi-instance production deployments.
const attempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const record = attempts.get(ip);
  if (record && record.resetAt > now && record.count >= 8) {
    return NextResponse.json({ error: "Хэт олон оролдлого. Түр хүлээгээд дахин оролдоно уу." }, { status: 429 });
  }
  try {
    const body = schema.parse(await req.json());
    await connectDB();
    const user = await User.findOne({ email: body.email.toLowerCase(), isActive: true }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
      const next = record && record.resetAt > now ? { count: record.count + 1, resetAt: record.resetAt } : { count: 1, resetAt: now + 15 * 60 * 1000 };
      attempts.set(ip, next);
      return NextResponse.json({ error: "Имэйл эсвэл нууц үг буруу байна." }, { status: 401 });
    }
    attempts.delete(ip);
    user.lastLoginAt = new Date();
    await user.save();
    await createSession({ userId: String(user._id), role: user.role, email: user.email, name: user.name });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Хүсэлтийг боловсруулах боломжгүй байна." }, { status: 400 });
  }
}

import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

const COOKIE_NAME = "shagai_admin_session";
function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET хамгийн багадаа 32 тэмдэгт байх ёстой.");
  return new TextEncoder().encode(value);
}

export type SessionUser = { userId: string; role: "super_admin" | "admin"; email: string; name: string };

export async function createSession(user: SessionUser) {
  const token = await new SignJWT(user).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime("8h").sign(secret());
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 60 * 60 * 8,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (typeof payload.userId !== "string" || !["admin", "super_admin"].includes(String(payload.role))) return null;
    return payload as unknown as SessionUser;
  } catch { return null; }
}

export async function getActiveUser() {
  const session = await getSession();
  if (!session) return null;
  await connectDB();
  const user = await User.findOne({ _id: session.userId, isActive: true }).select("_id name email role").lean() as { _id: unknown; name: string; email: string; role: SessionUser["role"] } | null;
  if (!user) return null;
  return { id: String(user._id), name: user.name, email: user.email, role: user.role as SessionUser["role"] };
}

export async function requireRole(roles: SessionUser["role"][]) {
  const user = await getActiveUser();
  if (!user) redirect("/admin/login");
  if (!roles.includes(user.role)) redirect("/admin?error=forbidden");
  return user;
}

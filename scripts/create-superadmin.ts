import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../src/models/User";

async function main() {
  const uri = process.env.MONGODB_URI;
  const name = process.env.SUPERADMIN_NAME;
  const email = process.env.SUPERADMIN_EMAIL?.toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;
  if (!uri || !name || !email || !password || password.length < 16) {
    throw new Error("MONGODB_URI, SUPERADMIN_NAME, SUPERADMIN_EMAIL болон 16+ тэмдэгт SUPERADMIN_PASSWORD шаардлагатай.");
  }
  await mongoose.connect(uri);
  const exists = await User.findOne({ role: "super_admin" });
  if (exists) throw new Error("Super Admin аль хэдийн байна. Энэ скрипт зөвхөн анхны үүсгэлтэд зориулагдсан.");
  if (await User.exists({ email })) throw new Error("Энэ имэйл аль хэдийн бүртгэлтэй байна.");
  await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12), role: "super_admin" });
  console.log(`Анхны Super Admin үүслээ: ${email}`);
  await mongoose.disconnect();
}
main().catch(async (e) => { console.error(e); await mongoose.disconnect().catch(()=>{}); process.exit(1); });

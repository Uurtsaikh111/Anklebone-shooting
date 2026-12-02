import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { AuditLog } from "@/models/AuditLog";
import { Archer } from "@/models/Archer";
import { Team } from "@/models/Team";
import { Competition } from "@/models/Competition";
import { Result } from "@/models/Result";
import { Title } from "@/models/Title";

export default async function AdminPage() {
  const actor = await requireRole(["admin", "super_admin"]);
  await connectDB();
  const [adminCount, logCount, archerCount, teamCount, competitionCount, resultCount, titleCount] = await Promise.all([
    User.countDocuments({ isActive: true }),
    actor.role === "super_admin" ? AuditLog.countDocuments() : Promise.resolve(null),
    Archer.countDocuments(), Team.countDocuments(), Competition.countDocuments(), Result.countDocuments(), Title.countDocuments({ isActive: true }),
  ]);
  return <main className="min-h-screen py-10"><div className="container">
    <div className="mb-8 rounded-2xl bg-[#173d32] p-7 text-[#fffaf0] shadow-lg"><div className="flex justify-between items-start gap-4 flex-wrap">
      <div><Link href="/" className="text-sm text-[#d9dfd6]">← Нийтийн сайт</Link><p className="mt-5 text-[10px] font-bold tracking-[.2em] text-[#d6b778]">Монголын шагайн харваа · ADMIN</p><h1 className="mt-2 text-3xl font-bold">Удирдлагын самбар</h1><p className="mt-2 text-sm text-[#d9dfd6]">Сайн байна уу, {actor.name}</p></div>
      <form action="/api/auth/logout" method="post"><button className="btn btn-secondary">Гарах</button></form>
    </div></div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
      <section className="card"><p className="muted">Харваач</p><p className="text-3xl font-bold mt-2">{archerCount}</p></section>
      <section className="card"><p className="muted">Баг</p><p className="text-3xl font-bold mt-2">{teamCount}</p></section>
      <section className="card"><p className="muted">Тэмцээн</p><p className="text-3xl font-bold mt-2">{competitionCount}</p></section>
      <section className="card"><p className="muted">Үр дүн</p><p className="text-3xl font-bold mt-2">{resultCount}</p></section>
      <section className="card"><p className="muted">Идэвхтэй цолны зэрэглэл</p><p className="text-3xl font-bold mt-2">{titleCount}</p></section>
      <section className="card"><p className="muted">Идэвхтэй админ</p><p className="text-3xl font-bold mt-2">{adminCount}</p></section>
      {actor.role === "super_admin" && <section className="card"><p className="muted">Үйлдлийн бүртгэл</p><p className="text-3xl font-bold mt-2">{logCount}</p></section>}
    </div>
    <section className="card mt-6">
      <h2 className="font-bold text-xl">Мэдээллийн удирдлага</h2>
      <p className="muted mt-2">Харваач, баг, тэмцээн болон үр дүнг бүртгэх, засах, устгах боломжтой.</p>
      <Link className="btn mt-4" href="/admin/management">Удирдлагын хэсэг нээх →</Link>
    </section>
    {actor.role === "super_admin" && <section className="card mt-6">
      <h2 className="font-bold text-xl">Super Admin</h2>
      <p className="muted mt-2">Admin эрх үүсгэх, идэвхгүй болгох боломжтой.</p>
      <Link className="btn mt-4" href="/admin/users">Admin удирдах</Link>
      <Link className="btn btn-secondary mt-4 ml-2" href="/admin/audit-logs">Үйлдлийн түүх</Link>
    </section>}
  </div></main>;
}

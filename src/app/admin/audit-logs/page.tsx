import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { AuditLog } from "@/models/AuditLog";
export default async function AuditPage() {
  await requireRole(["super_admin"]);
  await connectDB();
  const logs = await AuditLog.find().sort({createdAt:-1}).limit(100).lean();
  return <main className="container py-10"><Link href="/admin" className="text-sm muted">← Удирдлагын самбар</Link><h1 className="text-3xl font-bold mt-4">Үйлдлийн түүх</h1>
    <div className="card mt-7 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b"><th className="p-3">Огноо</th><th className="p-3">Хэрэглэгч</th><th className="p-3">Үйлдэл</th><th className="p-3">Тайлбар</th></tr></thead><tbody>
    {logs.map((l:any)=><tr key={String(l._id)} className="border-b"><td className="p-3 whitespace-nowrap">{new Date(l.createdAt).toLocaleString("mn-MN")}</td><td className="p-3">{l.actorEmail}</td><td className="p-3">{l.action}</td><td className="p-3">{l.summary}</td></tr>)}
    </tbody></table>{!logs.length && <p className="p-4 muted">Бүртгэл одоогоор алга.</p>}</div>
  </main>;
}

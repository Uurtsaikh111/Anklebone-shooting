import Link from "next/link";
import { requireRole } from "@/lib/auth";
import Management from "./Management";
export default async function ManagementPage(){await requireRole(["admin","super_admin"]);return <main className="min-h-screen py-8"><div className="container"><div className="mb-6 flex items-center justify-between gap-3 flex-wrap"><div><Link href="/admin" className="text-sm muted">← Удирдлагын самбар</Link><p className="mt-4 text-xs tracking-[.2em] font-bold text-[#a78343]">Монголын шагайн харваа</p><h1 className="text-3xl font-bold mt-1">Мэдээллийн удирдлага</h1><p className="muted mt-2">Харваач, баг, тэмцээн болон үр дүнгийн бүртгэл</p></div><Link href="/" className="btn btn-secondary">Нийтийн сайт</Link></div><Management/></div></main>}

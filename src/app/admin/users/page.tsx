import Link from "next/link";
import { requireRole } from "@/lib/auth";
import UserManager from "./UserManager";
export default async function UsersPage() {
  await requireRole(["super_admin"]);
  return <main className="container py-10"><Link href="/admin" className="text-sm muted">← Удирдлагын самбар</Link><h1 className="text-3xl font-bold mt-4">Admin эрх удирдах</h1><p className="muted mt-2">Энэ хэсэг зөвхөн Super Admin-д харагдана.</p><UserManager /></main>;
}

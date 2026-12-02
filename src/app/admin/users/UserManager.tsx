"use client";
import { useEffect, useState } from "react";
type UserRow = { _id: string; name: string; email: string; role: string; isActive: boolean; createdAt: string };
export default function UserManager() {
  const [users,setUsers] = useState<UserRow[]>([]);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  async function load() {
    const r = await fetch("/api/admin/users"); const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Уншихад алдаа гарлаа.");
    setUsers(d.users);
  }
  useEffect(()=>{ load().catch(e=>setError(e.message)); },[]);
  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setBusy(true);
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    try {
      const r = await fetch("/api/admin/users",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:form.get("name"),email:form.get("email"),password:form.get("password"),role:"admin"})});
      const d = await r.json(); if(!r.ok) throw new Error(d.error || "Үүсгэхэд алдаа гарлаа.");
      formElement.reset(); await load();
    } catch(e) { setError(e instanceof Error ? e.message : "Алдаа гарлаа."); }
    finally { setBusy(false); }
  }
  async function toggle(u: UserRow) {
    setError("");
    try {
      const r = await fetch(`/api/admin/users/${u._id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({isActive:!u.isActive})});
      const d = await r.json(); if(!r.ok) throw new Error(d.error || "Өөрчлөхөд алдаа гарлаа.");
      await load();
    } catch(e) { setError(e instanceof Error ? e.message : "Алдаа гарлаа."); }
  }
  return <div className="grid lg:grid-cols-2 gap-6 mt-7">
    <form className="card" onSubmit={create}>
      <h2 className="font-bold text-xl mb-5">Шинэ Admin үүсгэх</h2>
      <div className="field"><label>Нэр</label><input name="name" minLength={2} maxLength={100} required /></div>
      <div className="field"><label>Имэйл</label><input name="email" type="email" required /></div>
      <div className="field"><label>Түр нууц үг (12+ тэмдэгт)</label><input name="password" type="password" minLength={12} required /></div>
      <p className="muted text-sm mb-4">Нууц үгийг анхны нэвтрэлтээр солих бодлогыг production хувилбарт нэмж хэрэгжүүлэх шаардлагатай.</p>
      <button className="btn" disabled={busy}>{busy ? "Үүсгэж байна..." : "Admin үүсгэх"}</button>
    </form>
    <section className="card">
      <h2 className="font-bold text-xl mb-5">Админууд</h2>
      {users.map(u=><div key={u._id} className="border-b py-3 flex justify-between gap-3 items-center">
        <div><p className="font-semibold">{u.name}</p><p className="text-sm muted">{u.email} · {u.role}</p><p className="text-xs muted">{u.isActive ? "Идэвхтэй" : "Идэвхгүй"}</p></div>
        {u.role !== "super_admin" && <button className="btn btn-secondary text-sm" onClick={()=>toggle(u)}>{u.isActive ? "Идэвхгүй болгох" : "Идэвхжүүлэх"}</button>}
      </div>)}
      {!users.length && <p className="muted">Бүртгэлтэй хэрэглэгч алга.</p>}
    </section>
    {error && <p role="alert" className="text-red-700">{error}</p>}
  </div>;
}

"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Нэвтрэхэд алдаа гарлаа.");
      router.replace("/admin"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Алдаа гарлаа."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="card w-full max-w-md !border-[#d9c79f] !bg-[#fffefa] !p-7">
    <div className="mb-6"><p className="text-lg font-bold text-[#173d32]">Нэвтрэх эрх</p><p className="mt-1 text-xs text-[#68766e]">Бүртгэлтэй имэйл болон нууц үгээ оруулна уу.</p></div>
    <div className="field"><label htmlFor="email">Имэйл</label><input id="email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} /></div>
    <div className="field"><label htmlFor="password">Нууц үг</label><input id="password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} /></div>
    {error && <p role="alert" className="text-sm text-red-700 mb-4">{error}</p>}
    <button className="btn w-full" disabled={busy}>{busy ? "Нэвтэрч байна..." : "Нэвтрэх"}</button>
  </form>;
}

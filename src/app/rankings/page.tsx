import Link from "next/link";
import PublicHeader from "@/components/PublicHeader";
import { connectDB } from "@/lib/db";
import { Archer } from "@/models/Archer";
import { Title } from "@/models/Title";
import { sortArchersByTitle } from "@/lib/ranking";

export const dynamic = "force-dynamic";

export default async function Page() {
  await connectDB();
  const [archerDocs, titleDocs] = await Promise.all([
    Archer.find({ isPublished: true }).populate("team", "name").lean(),
    Title.find({ isActive: true }).sort({ rankOrder: 1 }).lean(),
  ]);
  const archers = sortArchersByTitle(archerDocs as any[], titleDocs as any[]);
  return <main className="min-h-screen"><PublicHeader/>
    <section className="page-hero"><div className="container py-12 md:py-16"><Link href="/" className="text-xs text-[#d9dfd6] hover:text-white">← НҮҮР ХУУДАС</Link><p className="page-kicker mt-8">Монголын шагайн харваа · МЭДЭЭЛЛИЙН САН</p><div className="mt-3 flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#c5a66e]/50 bg-white/5 text-2xl text-[#dfbf7e]">✧</span><h1 className="section-title text-3xl font-bold md:text-4xl">Цол, чансаа</h1></div><p className="mt-4 max-w-2xl text-sm leading-7 text-[#e2e8df]">Нэгдүгээрт цолны эрэмбэ, ижил цол дотор хамгийн түрүүнд цол хүртсэн огноог баримтална.</p></div></section>
    <section className="container py-10"><div className="card overflow-x-auto"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="section-title text-2xl font-bold">Харваачдын чансаа</h2><span className="status-pill">{archers.length} харваач</span></div>
      {archers.length ? <table className="w-full min-w-[620px] text-left text-sm"><thead><tr className="border-b text-xs muted"><th className="py-3 pr-3">Байр</th><th className="py-3 pr-3">Харваач</th><th className="py-3 pr-3">Цол</th><th className="py-3 pr-3">Цол хүртсэн огноо</th><th className="py-3">Баг</th></tr></thead><tbody>{archers.map((a:any,index:number)=><tr key={String(a._id)} className="border-b last:border-0"><td className="py-4 pr-3 font-bold text-[#a78343]">{index+1}</td><td className="py-4 pr-3 font-semibold">{a.familyName} {a.givenName}</td><td className="py-4 pr-3">{a.title||"Цолгүй"}</td><td className="py-4 pr-3">{a.titleAwardedAt?new Date(a.titleAwardedAt).toLocaleDateString("mn-MN"):"Огноо бүртгээгүй"}</td><td className="py-4">{a.team?.name||"—"}</td></tr>)}</tbody></table> : <p className="muted py-8 text-center">Чансааны мэдээлэл хараахан бүртгэгдээгүй байна.</p>}
    </div></section><footer className="mt-10 border-t border-[#e8e1d2]"><div className="container py-7 text-xs muted">© {new Date().getFullYear()} Монголын шагайн харвааны нэгдсэн систем</div></footer></main>;
}

import Link from "next/link";
const links = [
  ["Харваачид", "/archers", "Харваачдын танилцуулга, цол, харьяалал", "♙"],
  ["Цол, чансаа", "/rankings", "Баталгаажсан амжилтад суурилсан чансаа", "✧"],
  ["Багууд", "/teams", "Багийн бүрэлдэхүүн, түүх", "♧"],
  ["Тэмцээнүүд", "/competitions", "Тэмцээний мэдээлэл, үр дүн", "◎"],
  ["Статистик", "/statistics", "Амжилт, медаль, бүс нутгийн үзүүлэлт", "▥"],
  ["Архив", "/archive", "Өмнөх жилийн тэмцээн, үр дүн", "◷"],
] as const;
export default function Home() {
  return <main>
    <header className="site-header"><div className="container flex min-h-[82px] items-center justify-between gap-5">
      <Link href="/" className="flex items-center gap-3"><span className="brand-mark">ᠮ</span><span><span className="block font-bold tracking-wide"></span><span className="block text-[10px] tracking-[.2em] text-[#c9b88f]">ҮНДЭСНИЙ НЭГДСЭН СИСТЕМ</span></span></Link>
      <nav className="desktop-nav flex items-center gap-6">{links.slice(0,4).map(([t,h])=><Link className="nav-link" href={h} key={h}>{t}</Link>)}</nav>
      <Link href="/admin/login" className="rounded-full border border-[#c4a36a] px-4 py-2 text-xs font-bold text-[#f2d69f] hover:bg-[#c4a36a] hover:text-[#173d32]">Админ нэвтрэх ↗</Link>
    </div></header>
    <section className="hero-pattern"><div className="container relative z-10 grid min-h-[430px] items-center gap-10 py-20 md:grid-cols-[1.25fr_.75fr]">
      <div><p className="eyebrow">ӨВ СОЁЛ · УР ЧАДВАР · ӨВЛӨН УЛАМЖЛАЛ</p><div className="ornament mt-5"/><h1 className="section-title mt-7 max-w-3xl text-4xl font-bold leading-[1.15] md:text-6xl">Монголын шагайн харвааны<br/><span className="text-[#dfbf7e]">нэгдсэн мэдээллийн сан</span></h1><p className="mt-6 max-w-xl text-base leading-8 text-[#e2e8df]">Харваач, баг, тэмцээн, цол болон амжилтын түүхийг нэг дороос.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/competitions" className="btn !border-[#d4b574] !bg-[#c19a55] !text-[#1b332a]">Тэмцээн үзэх <span className="ml-3">→</span></Link><Link href="/archers" className="rounded-xl border border-white/30 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">Харваачидтай танилцах</Link></div></div>
      <div className="hidden justify-center md:flex"><div className="relative grid h-64 w-64 place-items-center rounded-full border border-[#c5a66e]/50"><div className="absolute inset-4 rounded-full border border-dashed border-[#c5a66e]/40"/><div className="absolute inset-9 rounded-full border border-[#c5a66e]/30"/><div className="text-center"><div className="text-7xl text-[#dfbf7e]">ᠮ</div><p className="mt-3 text-[10px] tracking-[.28em] text-[#dfbf7e]">СОЁЛЫН ӨВ</p></div></div></div>
    </div></section>
    <section className="container py-16 md:py-20"><div className="mb-9 flex flex-wrap items-end justify-between gap-4"><div><p className="page-kicker">МЭДЭЭЛЛИЙН БҮЛГҮҮД</p><h2 className="section-title mt-3 text-3xl font-bold">Системийн үндсэн хэсгүүд</h2><p className="muted mt-2">Шагайн харвааны мэдээллийг ангиллаар нь үзэх</p></div><div className="ornament mb-2"/></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{links.map(([title, href, desc, icon]) => <Link key={href} href={href} className="card feature-card group"><div className="flex items-start justify-between"><span className="icon-tile">{icon}</span><span className="text-lg text-[#b58a42] transition group-hover:translate-x-1">↗</span></div><h3 className="mt-6 text-xl font-bold">{title}</h3><p className="muted mt-2 text-sm leading-6">{desc}</p><div className="mt-6 border-t border-[#eee7d9] pt-4 text-xs font-bold tracking-wide text-[#245747]">ДЭЛГЭРЭНГҮЙ ҮЗЭХ →</div></Link>)}</div>
    </section>
    <section className="border-y border-[#e8e1d2] bg-[#f0ede4]"><div className="container flex flex-wrap items-center justify-between gap-6 py-10"><div><p className="page-kicker">ӨВ СОЁЛОО ХАМТДАА</p><h2 className="section-title mt-2 text-2xl font-bold">Монгол наадгайн үнэт өвийг цахимд</h2></div><p className="max-w-lg text-sm leading-7 text-[#68766e]">Үндэсний уламжлал, харваачдын амжилт, тэмцээний түүхийг бүртгэн хадгалах нэгдсэн орчин.</p></div></section>
    <footer className="bg-[#14372e] text-[#d9dfd6]"><div className="container flex flex-wrap justify-between gap-4 py-8 text-xs"><span>© {new Date().getFullYear()} Монголын шагайн харвааны нэгдсэн систем</span><span className="tracking-widest text-[#c9aa70]">ӨВ СОЁЛ · ӨВЛӨН УЛАМЖЛАЛ</span></div></footer>
  </main>;
}

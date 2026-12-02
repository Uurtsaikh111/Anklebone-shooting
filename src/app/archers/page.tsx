import Link from "next/link";
import PublicHeader from "@/components/PublicHeader";
import { connectDB } from "@/lib/db";
import { Archer } from "@/models/Archer";
import { Title } from "@/models/Title";
import "@/models/Team"; // populate("team") ажиллахын тулд Team model бүртгэгдсэн байх ёстой
import { sortArchersByTitle } from "@/lib/ranking";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 10;

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Cloudinary зургийг хэрэгтэй хэмжээгээр нь жижигсгэж ачаална
const img = (u: string, size: number) =>
  u.replace("/upload/", `/upload/c_fill,g_auto,w_${size},h_${size},f_auto,q_auto/`);

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; aimag?: string; title?: string; page?: string }>;
}) {
  const { q = "", aimag = "", title = "", page = "1" } = await searchParams;
  await connectDB();

  const filter: any = { isPublished: true };
  if (q.trim()) {
    const re = new RegExp(esc(q.trim()), "i");
    filter.$or = [{ familyName: re }, { givenName: re }];
  }
  if (aimag) filter.aimag = aimag;
  if (title) filter.title = title;

  const [archerDocs, titleDocs, aimagList] = await Promise.all([
    Archer.find(filter).populate("team", "name").lean(),
    Title.find({ isActive: true }).sort({ rankOrder: 1 }).lean(),
    Archer.distinct("aimag", { isPublished: true }),
  ]);

  const sorted = sortArchersByTitle(archerDocs as any[], titleDocs as any[]);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, parseInt(page) || 1), totalPages);
  const start = (current - 1) * PAGE_SIZE;
  const archers = sorted.slice(start, start + PAGE_SIZE);

  const href = (p: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (aimag) sp.set("aimag", aimag);
    if (title) sp.set("title", title);
    sp.set("page", String(p));
    return `?${sp.toString()}`;
  };

  const fmtDate = (d: any, empty: string) =>
    d ? new Date(d).toLocaleDateString("mn-MN") : empty;

  return (
    <main className="min-h-screen">
      <PublicHeader />

      <section className="page-hero">
        <div className="container py-12 md:py-16">
          <div className="mt-3 flex items-center gap-2">
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#c5a66e]/50 bg-white/5 text-2xl text-[#dfbf7e]">
              ♙
            </span>
            <h1 className="section-title text-3xl font-bold md:text-4xl">Харваачид</h1>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#e2e8df]">
            Цолны эрэмбээр, ижил цолтой харваачдыг цол авсан огноогоор эрэмбэлэв.
          </p>
        </div>
      </section>

      <section className="container py-10">
        <div className="card">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="section-title text-2xl font-bold">Харваачдын бүртгэл</h2>
            <span className="status-pill">Нийт {total} харваач</span>
          </div>

          <form className="mb-5 grid gap-2 sm:flex sm:flex-wrap" method="get">
            <input
              name="q"
              defaultValue={q}
              placeholder="Овог, нэрээр хайх"
              className="w-full rounded-lg border px-3 py-2 text-sm sm:w-auto"
            />
            <select
              name="aimag"
              defaultValue={aimag}
              className="w-full rounded-lg border px-3 py-2 text-sm sm:w-auto"
            >
              <option value="">Бүх аймаг</option>
              {aimagList
                .filter(Boolean)
                .sort()
                .map((a: string) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
            </select>
            <select
              name="title"
              defaultValue={title}
              className="w-full rounded-lg border px-3 py-2 text-sm sm:w-auto"
            >
              <option value="">Бүх цол</option>
              {titleDocs.map((t: any) => (
                <option key={String(t._id)} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
            <button className="rounded-lg bg-[#2f4a3a] px-4 py-2 text-sm text-white">
              Хайх
            </button>
            {(q || aimag || title) && (
              <Link href="?" className="px-3 py-2 text-sm muted">
                Цэвэрлэх
              </Link>
            )}
          </form>

          {archers.length ? (
            <>
              {/* Утас: зураг дээд талд бүтэн өргөнөөр, мэдээлэл доор. Карт бүхлээрээ дарагдана */}
              <div className="grid gap-4 md:hidden">
                {archers.map((a: any, i: number) => (
                  <Link
                    key={String(a._id)}
                    href={`/archers/${String(a._id)}`}
                    className="block overflow-hidden rounded-2xl border border-[#e8e1d2] bg-white shadow-sm"
                  >
                    <div className="relative aspect-square w-full bg-[#eef0ea]">
                      {a.photo ? (
                        <img
                          src={img(a.photo, 600)}
                          alt={`${a.familyName} ${a.givenName}`}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 grid place-items-center text-6xl text-[#2f4a3a]/30">
                          ♙
                        </div>
                      )}
                      <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-[#2f4a3a] text-sm font-semibold text-white shadow">
                        {start + i + 1}
                      </span>
                    </div>

                    <div className="p-4">
                      <h3 className="text-lg font-bold leading-snug">
                        {a.familyName} {a.givenName}
                      </h3>
                      <span className="status-pill mt-1 inline-block">
                        {a.title || "Цолгүй"}
                      </span>

                      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#e8e1d2] pt-3 text-xs">
                        <div className="col-span-2">
                          <dt className="muted">Цол авсан</dt>
                          <dd className="mt-0.5 font-medium">
                            {fmtDate(a.titleAwardedAt, "Бүртгээгүй")}
                          </dd>
                        </div>
                        <div>
                          <dt className="muted">Аймаг</dt>
                          <dd className="mt-0.5 font-medium">{a.aimag || "—"}</dd>
                        </div>
                        <div>
                          <dt className="muted">Сум</dt>
                          <dd className="mt-0.5 font-medium">{a.sum || "—"}</dd>
                        </div>
                        <div className="col-span-2">
                          <dt className="muted">Баг</dt>
                          <dd className="mt-0.5 font-medium">{a.team?.name || "—"}</dd>
                        </div>
                      </dl>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Том дэлгэц: хүснэгт */}
              <table className="hidden w-full text-left text-sm md:table">
                <thead>
                  <tr className="border-b text-xs muted">
                    <th className="py-3 pr-3">№</th>
                    <th className="py-3 pr-3">Овог, нэр</th>
                    <th className="py-3 pr-3">Цол</th>
                    <th className="py-3 pr-3">Цол авсан огноо</th>
                    <th className="py-3 pr-3">Баг</th>
                    <th className="py-3 pr-3">Аймаг</th>
                    <th className="py-3">Сум</th>
                  </tr>
                </thead>
                <tbody>
                  {archers.map((a: any, i: number) => (
                    <tr key={String(a._id)} className="border-b last:border-0">
                      <td className="py-4 pr-3 muted">{start + i + 1}</td>
                      <td className="py-3 pr-3 font-semibold">
                        <Link
                          href={`/archers/${String(a._id)}`}
                          className="flex items-center gap-4 hover:underline"
                        >
                          {a.photo ? (
                            <img
                              src={img(a.photo, 200)}
                              alt=""
                              loading="lazy"
                              className="h-20 w-20 shrink-0 rounded-full border object-cover"
                            />
                          ) : (
                            <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-[#eef0ea] text-3xl text-[#2f4a3a]/40">
                              ♙
                            </span>
                          )}
                          <span className="text-base">
                            {a.familyName} {a.givenName}
                          </span>
                        </Link>
                      </td>
                      <td className="py-3 pr-3">{a.title || "—"}</td>
                      <td className="py-3 pr-3">
                        {fmtDate(a.titleAwardedAt, "Огноо бүртгээгүй")}
                      </td>
                      <td className="py-3 pr-3">{a.team?.name || "—"}</td>
                      <td className="py-3 pr-3">{a.aimag || "—"}</td>
                      <td className="py-3">{a.sum || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <p className="muted py-8 text-center">Хайлтад тохирох харваач олдсонгүй.</p>
          )}

          {totalPages > 1 && (
            <nav className="mt-6 flex items-center justify-between text-sm">
              {current > 1 ? <Link href={href(current - 1)}>← Өмнөх</Link> : <span />}
              <span className="muted">
                {current} / {totalPages}
              </span>
              {current < totalPages ? (
                <Link href={href(current + 1)}>Дараах →</Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </div>
      </section>

      <footer className="mt-10 border-t border-[#e8e1d2]">
        <div className="container py-7 text-xs muted">
          © {new Date().getFullYear()} Монголын шагайн харвааны нэгдсэн систем
        </div>
      </footer>
    </main>
  );
}
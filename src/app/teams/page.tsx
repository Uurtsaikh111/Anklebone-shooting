
import Link from "next/link";
import PublicHeader from "@/components/PublicHeader";
import { connectDB } from "@/lib/db";
import { Team } from "@/models/Team";
import { Archer } from "@/models/Archer";

export const dynamic = "force-dynamic";

export default async function Page() {
  await connectDB();

  const [teams, archers] = await Promise.all([
    Team.find({ isPublished: true })
      .populate("captain", "familyName givenName title")
      .sort({ name: 1 })
      .lean(),

    Archer.find({ isPublished: true })
      .populate("team", "name")
      .sort({ familyName: 1, givenName: 1 })
      .lean(),
  ]);

  return (
    <main className="min-h-screen bg-[#f7f5f0]">
      <PublicHeader />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#24251f]">
        <div className="absolute inset-0 bg-gradient-to-br from-[#35362d] via-[#24251f] to-[#171813]" />

        
      </section>

      {/* TEAM LIST */}
      <section className="container py-8 md:py-12">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#a1844c]">
              Teams directory
            </p>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#29251e] md:text-3xl">
              Багууд
            </h2>

            <p className="mt-2 text-sm text-[#8a8173]">
              Багийн танилцуулга болон бүрэлдэхүүн
            </p>
          </div>

          <div className="rounded-full border border-[#e5ddcf] bg-white px-4 py-2 text-sm font-semibold text-[#756044] shadow-sm">
            {teams.length} баг бүртгэлтэй
          </div>
        </div>

        {teams.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-7">
            {teams.map((team: any) => {
              const teamMembers = archers.filter(
                (archer: any) =>
                  String(
                    typeof archer.team === "object"
                      ? archer.team?._id
                      : archer.team
                  ) === String(team._id)
              );

              const captainId =
                typeof team.captain === "object"
                  ? team.captain?._id
                  : team.captain;

              const captain = team.captain;

              const members = teamMembers.filter(
                (archer: any) =>
                  String(archer._id) !== String(captainId)
              );

              return (
                <article
                  key={String(team._id)}
                  className="group relative overflow-hidden rounded-[26px] border border-[#e8e0d3] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl md:p-7"
                >
                  {/* CARD TOP DECORATION */}
                  <div className="absolute right-0 top-0 h-1 w-full bg-gradient-to-r from-[#b08b4e] via-[#ddc38d] to-[#b08b4e] opacity-80" />

                  {/* TEAM HEADER */}
                  <div className="border-b border-[#eee8de] pb-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#a1844d]">
                          TEAM PROFILE
                        </p>

                        <h3 className="mt-2 break-words text-2xl font-extrabold tracking-tight text-[#29251d] md:text-3xl">
                          {team.name}
                        </h3>
                      </div>

                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#eee4d1] bg-[#f7f2e8] text-xl transition-transform duration-300 group-hover:scale-110">
                        🏹
                      </div>
                    </div>

                    {/* TEAM INFO */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {team.aimag && (
                        <span className="inline-flex items-center rounded-full border border-[#eee7dc] bg-[#faf8f4] px-3 py-1.5 text-xs font-medium text-[#756044]">
                          📍 {team.aimag}
                        </span>
                      )}

                      {team.foundedYear && (
                        <span className="inline-flex items-center rounded-full border border-[#eee7dc] bg-[#faf8f4] px-3 py-1.5 text-xs font-medium text-[#756044]">
                          🗓 {team.foundedYear}
                        </span>
                      )}

                      <span className="inline-flex items-center rounded-full border border-[#eee7dc] bg-[#faf8f4] px-3 py-1.5 text-xs font-medium text-[#756044]">
                        👥 {teamMembers.length} харваач
                      </span>
                    </div>
                  </div>

                  {/* CAPTAIN */}
                  <div className="my-5 overflow-hidden rounded-2xl border border-[#e5d2ae] bg-gradient-to-br from-[#fbf7ee] to-[#f1e6d2] p-5 transition-colors">
                    <div className="flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-[#96733c]">
                      <span className="text-lg">♛</span>
                      БАГИЙН АХЛАГЧ
                    </div>

                    {captain ? (
                      <div className="mt-3">
                        <h4 className="text-lg font-bold text-[#302719] md:text-xl">
                          {captain.familyName} {captain.givenName}
                        </h4>

                        <p className="mt-1 text-sm text-[#806b48]">
                          {captain.title || "Харваач"}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-[#806b48]">
                        Ахлагч бүртгэгдээгүй
                      </p>
                    )}
                  </div>

                  {/* MEMBERS */}
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <h4 className="text-base font-bold text-[#302719]">
                        Багийн бүрэлдэхүүн
                      </h4>

                      <span className="rounded-full bg-[#f3efe7] px-3 py-1 text-xs font-semibold text-[#756044]">
                        {members.length} гишүүн
                      </span>
                    </div>

                    {members.length > 0 ? (
                      <div className="space-y-2">
                        {members.map((archer: any, index: number) => (
                          <div
                            key={String(archer._id)}
                            className="flex items-center gap-3 rounded-xl border border-[#eee8de] bg-[#fdfcf9] px-3 py-3 transition-all duration-200 hover:border-[#d6c39e] hover:bg-[#f8f3e9]"
                          >
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#eee7d9] text-xs font-bold text-[#806b48]">
                              {String(index + 1).padStart(2, "0")}
                            </span>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-[#342d22]">
                                {archer.familyName} {archer.givenName}
                              </p>

                              <p className="mt-1 text-xs text-[#96866d]">
                                {archer.title || "Харваач"}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-[#ded4c3] bg-[#fcfaf6] p-5 text-center text-sm text-[#9a8b74]">
                        Одоогоор бусад гишүүн бүртгэгдээгүй байна.
                      </div>
                    )}
                  </div>

                  {/* SPONSOR */}
                  {team.sponsorCompany && (
                    <div className="mt-5 border-t border-[#eee8de] pt-4">
                      <p className="text-xs font-medium text-[#a0937f]">
                        ИВЭЭН ТЭТГЭГЧ
                      </p>

                      <p className="mt-1 font-semibold text-[#342d22]">
                        {team.sponsorCompany}
                      </p>
                    </div>
                  )}

                  {/* DESCRIPTION */}
                  {team.description && (
                    <div className="mt-4 rounded-xl bg-[#faf8f4] p-4">
                      <p className="text-xs font-medium text-[#a0937f]">
                        БАГИЙН ТУХАЙ
                      </p>

                      <p className="mt-2 text-sm leading-7 text-[#665b4b]">
                        {team.description}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-[#e8e0d3] bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#f5efe3] text-3xl">
              🏹
            </div>

            <h3 className="mt-4 font-bold text-[#302719]">
              Баг бүртгэгдээгүй байна
            </h3>

            <p className="mt-2 text-sm text-[#958873]">
              Одоогоор нийтэд харагдах баг бүртгэгдээгүй байна.
            </p>
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="mt-10 border-t border-[#e8e1d2] bg-white">
        <div className="container py-7 text-xs text-[#958873]">
          © {new Date().getFullYear()} Монголын шагайн харвааны нэгдсэн систем
        </div>
      </footer>
    </main>
  );
}

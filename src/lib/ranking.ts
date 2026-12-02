/**
 * Rank archers by title seniority. Lower Title.rankOrder means a higher title.
 * For archers with the same title, the earlier title-awarded date ranks first.
 * Missing title dates are placed after dated holders of the same title.
 */
export function sortArchersByTitle<T extends { title?: string | null; titleAwardedAt?: Date | string | null; familyName?: string; givenName?: string }>(
  archers: T[],
  titles: Array<{ name: string; rankOrder: number }>,
): T[] {
  const rank = new Map(titles.map((title) => [title.name, title.rankOrder]));
  return [...archers].sort((a, b) => {
    const aRank = rank.get(a.title || "") ?? Number.MAX_SAFE_INTEGER;
    const bRank = rank.get(b.title || "") ?? Number.MAX_SAFE_INTEGER;
    if (aRank !== bRank) return aRank - bRank;

    const aDate = a.titleAwardedAt ? new Date(a.titleAwardedAt).getTime() : Number.MAX_SAFE_INTEGER;
    const bDate = b.titleAwardedAt ? new Date(b.titleAwardedAt).getTime() : Number.MAX_SAFE_INTEGER;
    if (aDate !== bDate) return aDate - bDate;

    const family = (a.familyName || "").localeCompare(b.familyName || "", "mn");
    return family || (a.givenName || "").localeCompare(b.givenName || "", "mn");
  });
}

type Day = { date: string; count: number };

export type CommitWeek = {
  /** First day of the week, as YYYY-MM-DD. */
  start: string;
  total: number;
  /** Total compared with the best week, from 0 to 1. */
  share: number;
  /** One of the best weeks of the year. */
  isBest: boolean;
};

const DAYS_IN_WEEK = 7;
const BEST_SHARE_OF_WEEKS = 0.25;

/** Groups days, oldest first, into weeks that end on the latest day. */
export function toCommitWeeks(days: readonly Day[]): CommitWeek[] {
  const lead = days.length % DAYS_IN_WEEK;
  const count = Math.ceil(days.length / DAYS_IN_WEEK);
  const weeks = Array.from({ length: count }, (_, index) => {
    const end = (lead || DAYS_IN_WEEK) + index * DAYS_IN_WEEK;
    const week = days.slice(Math.max(0, end - DAYS_IN_WEEK), end);
    return {
      start: week[0].date,
      total: week.reduce((sum, day) => sum + day.count, 0),
    };
  });

  const ranked = weeks
    .map(({ total }) => total)
    .filter((total) => total > 0)
    .sort((a, b) => b - a);
  const best = ranked[0] ?? 0;
  const bar = ranked[Math.ceil(ranked.length * BEST_SHARE_OF_WEEKS) - 1];

  return weeks.map((week) => ({
    ...week,
    share: best > 0 ? week.total / best : 0,
    isBest: bar !== undefined && week.total >= bar,
  }));
}

/** Reads a custom length: whole minutes from 1 to 60, or null for anything else. */
export function parseMinutes(text: string): number | null {
  const t = text.trim();
  if (!/^\d{1,2}$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 && n <= 60 ? n : null;
}

/** Minutes practised today, from saved sessions, in the phone's local time. */
export function minutesToday(sessions: { startedAt: string; actualMinutes: number }[], now: Date): number {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  return sessions
    .filter((s) => {
      const t = new Date(s.startedAt).getTime();
      return t >= start && t < end;
    })
    .reduce((sum, s) => sum + s.actualMinutes, 0);
}

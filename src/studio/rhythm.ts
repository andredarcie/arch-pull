import type { DailyTheme, ThemeIndex } from "../lib/theme";
import { loadThemeFile } from "../lib/themeFile";
import { getWeaknesses } from "../lib/weaknesses";
import { read, save, today, record, historyLog } from "./storage";
import { config } from "../config";

export type Decision = {
  a: string;
  b: string;
  match: boolean;
  why: string;
  theme: string;
  review?: boolean;
};
type Scheduled = {
  item: Decision;
  due: string;
  level: number;
  mastered: boolean;
};
export type Round = {
  date: string;
  index: number;
  questions: Decision[];
  answers: boolean[];
  finished: boolean;
  seconds: number;
};
const identity = (item: Decision) => JSON.stringify([item.a, item.b]);
export function offset(date: string, n: number) {
  const value = new Date(date);
  value.setUTCDate(value.getUTCDate() + n);
  return value.toISOString().slice(0, 10);
}
export function weekOf(day: string) {
  const monday = offset(day, -((new Date(day).getUTCDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => offset(monday, i));
}
export function roundToday(day = today()) {
  const round = read<Round | null>("round", null);
  return round?.date === day ? round : null;
}
export function queue() {
  return read<Scheduled[]>("schedule", []);
}
export async function prepare(day: string): Promise<Round> {
  const current = roundToday(day);
  if (current) return current;
  const schedule = queue();
  const due = schedule
    .filter((s) => s.due <= day)
    .sort((a, b) => a.due.localeCompare(b.due) || a.level - b.level);
  const selected: Decision[] = [];
  const seen = new Set(schedule.map((s) => identity(s.item)));
  const add = (item: Decision) => {
    if (!seen.has(identity(item)) && selected.length < config.roundSize) {
      selected.push(item);
      seen.add(identity(item));
    }
  };
  for (const s of due.slice(0, config.roundSize - 1))
    selected.push({ ...s.item, review: true });
  for (const weak of getWeaknesses()) {
    if (selected.length >= config.roundSize - 1) break;
    if (!weak.explanation) continue;
    add({
      a: weak.a,
      b: weak.b,
      match: weak.match,
      why: weak.explanation,
      theme: weak.themeTitle,
      review: true,
    });
    if (selected.length >= config.roundSize - 1) break;
  }
  const themes = (await loadThemeFile<ThemeIndex[]>("index")).filter(
    (t) => t.date <= day,
  );
  const seed = Date.parse(day) / 86400000;
  for (
    let i = 0;
    i < themes.length && selected.length < config.roundSize;
    i++
  ) {
    const file = themes[(seed + i) % themes.length];
    const theme = await loadThemeFile<DailyTheme>(file.date);
    const pairs = theme.cards.filter((c) => c.kind === "pair");
    const options: Decision[] = [];
    for (let j = 0; j < pairs.length; j++) {
      const p = pairs[(seed + j + i) % pairs.length];
      if (p.conceptA && p.conceptB && p.explanation && p.match !== null) {
        const item = {
          a: p.conceptA,
          b: p.conceptB,
          match: p.match,
          why: p.explanation,
          theme: file.title,
        };
        if (!seen.has(identity(item))) options.push(item);
      }
    }
    const homogeneous =
      selected.length > 1 &&
      selected.every((q) => q.match === selected[0].match);
    const choice = homogeneous
      ? (options.find((o) => o.match !== selected[0].match) ?? options[0])
      : options[0];
    if (choice) add(choice);
  }
  for (const s of due.slice(config.roundSize - 1, config.roundSize))
    if (selected.length < config.roundSize)
      selected.push({ ...s.item, review: true });
  for (const s of [...schedule].sort((a, b) => a.due.localeCompare(b.due))) {
    if (selected.length >= config.roundSize) break;
    if (!selected.some((q) => identity(q) === identity(s.item)))
      selected.push({ ...s.item, review: true });
  }
  if (!selected.length) throw Error("Sem decisões disponíveis");
  const round = {
    date: day,
    index: 0,
    questions: selected,
    answers: [],
    finished: false,
    seconds: 0,
  };
  const existing = roundToday(day);
  if (existing) return existing;
  save("round", round);
  return round;
}

export function complete(round: Round) {
  if (
    round.finished ||
    round.answers.length !== round.questions.length ||
    round.date !== today() ||
    roundToday()?.finished
  )
    return;
  const schedule = queue();
  let score = 0;
  for (const [i, item] of round.questions.entries()) {
    const index = schedule.findIndex(
      (s) => identity(s.item) === identity(item),
    );
    const right = item.match === round.answers[i];
    if (right) score++;
    const level = right
      ? Math.min((schedule[index]?.level ?? 0) + 1, config.intervals.length - 1)
      : 0;
    const entry = {
      item,
      level,
      mastered: level >= 2 || !!schedule[index]?.mastered,
      due: offset(round.date, config.intervals[level]),
    };
    if (index < 0) schedule.push(entry);
    else schedule[index] = entry;
  }
  save("schedule", schedule);
  save("round", { ...round, finished: true });
  if (!historyLog().some((r) => r.id === "sprint" && r.date === round.date))
    record({
      id: "sprint",
      date: round.date,
      title: "Desafio do dia",
      score,
      total: round.questions.length,
      seconds: round.seconds,
    });
}

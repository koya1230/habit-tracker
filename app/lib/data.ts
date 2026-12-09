import postgres from "postgres";
import type { Habit } from "./definitions";
import { getCurrentUserId } from "./session";
import { string, z } from "zod";
import type { HabitWithCheck, DayRecord } from "./definitions";
import { getToday, addDays } from "./date";
import { calcStreak } from "./streak";

const sql = postgres(process.env.POSTGRES_URL!, { ssl: "require" });

type HabitRow = Habit & {
  checked_today: boolean;
  dates: string[];
};

export async function fetchHabits(): Promise<HabitWithCheck[]> {
  const userId = await getCurrentUserId();
  const today = getToday();

  try {
    const rows = await sql<HabitRow[]>`
            select
             h.id, h.user_id, h.name, h.created_at,
             exists (
             select 1 from checks c
             where c.habit_id = h.id and c.date = ${today}::date
             ) as checked_today,
            array(
            select to_char(c.date, 'YYYY-MM-DD')
            from checks c
            where c.habit_id = h.id and c.date <= ${today}::date
            ) as dates
            from habits h
            where h.user_id = ${userId}
            order by h.created_at ASC
        `;
    return rows.map(({ dates, ...habit }) => ({
      ...habit,
      streak: calcStreak(dates, today),
    }));
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("習慣の取得に失敗しました。");
  }
}

export async function fetchHabitById(id: string) {
  if (!z.uuid().safeParse(id).success) {
    return undefined;
  }

  const userId = await getCurrentUserId();

  try {
    const habits = await sql<Habit[]>`
        select id, user_id, name, created_at
        from habits
        where id = ${id} and user_id = ${userId}
        `;
    return habits[0];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("習慣の取得に失敗しました。");
  }
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

const RECORD_DAYS = 14;

export async function fetchRecords(): Promise<DayRecord[]> {
  const userId = await getCurrentUserId();
  const today = getToday();
  const from = addDays(today, -(RECORD_DAYS - 1));

  try {
    const habits = await sql<
      { id: string; name: string; created_on: string }[]
    >`
    select
        id, name,
        to_char(created_at at time zone 'Asia/Tokyo', 'YYYY-MM-DD') as created_on
    from habits
    where user_id = ${userId}
    order by created_at asc
    `;

    const checks = await sql<{ habit_id: string; date: string }[]>`
    select c.habit_id, to_char(c.date, 'YYYY-MM-DD') as date
    from checks c
    join habits h on h.id = c.habit_id
    where h.user_id = ${userId}
        and c.date between ${from}::date and ${today}::date
        `;

    const done = new Set(checks.map((c) => `${c.habit_id}:${c.date}`));

    const records: DayRecord[] = [];
    for (let i = 0; i < RECORD_DAYS; i++) {
      const date = addDays(today, -i);
      const dayHabits = habits
        .filter((h) => h.created_on <= date)
        .map((h) => ({
          id: h.id,
          name: h.name,
          checked: done.has(`${h.id}:${date}`),
        }));

      if (dayHabits.length > 0) {
        records.push({ date, habits: dayHabits });
      }
    }
    return records;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("記録の取得に失敗しました。");
  }
}

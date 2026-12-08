import postgres from "postgres";
import type { Habit } from "./definitions";
import { getCurrentUserId } from "./session";
import { z } from "zod";
import type { HabitWithCheck } from "./definitions";
import { getToday } from "./date";

const sql = postgres(process.env.POSTGRES_URL!, { ssl: "require" });

export async function fetchHabits() {
  const userId = await getCurrentUserId();
  const today = getToday();

  try {
    const habits = await sql<HabitWithCheck[]>`
            select
             h.id, h.user_id, h.name, h.created_at,
             exists (
             select 1 from checks c
             where c.habit_id = h.id and c.date = ${today}::date
             ) as checked_today

            from habits h
            where h.user_id = ${userId}
            order by h.created_at ASC
        `;
    return habits;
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

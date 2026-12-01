import postgres from "postgres";
import type { Habit } from "./definitions";
import { getCurrentUserId } from "./session";

const sql = postgres(process.env.POSTGRES_URL!, { ssl: "require" });

export async function fetchHabits() {
  const userId = await getCurrentUserId();

  try {
    const habits = await sql<Habit[]>`
            select id, user_id, name, created_at
            from habits
            where user_id = ${userId}
            order by created_at ASC
        `;
    return habits;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("習慣の取得に失敗しました。");
  }
}

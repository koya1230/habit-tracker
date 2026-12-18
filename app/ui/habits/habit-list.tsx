import { fetchHabits } from "@/app/lib/data";
import Link from "next/link";
import DeleteHabitButton from "./delete-button";
import CheckButton from "./check-button";
import { getToday } from "@/app/lib/date";

export default async function HabitList() {
  const habits = await fetchHabits();
  const today = getToday();

  if (habits.length === 0) {
    return (
      <p className="test-sm test-grey-500">
        まだ習慣がありません。「+ 追加」から登録しましょう。
      </p>
    );
  }

  return (
    <ul className="divide-y rounded-md border">
      {habits.map((habit) => (
        <li
          className="flex items-center justify-between px-3 py-2"
          key={habit.id}
        >
          <div className="flex items-center gap-3">
          <CheckButton habitId={habit.id} date={today} checked={habit.checked_today} />
          <span>{habit.name}</span>
          {habit.streak > 0 && (
            <span className="text-sm text-orange-600">{habit.streak}日連続</span>
          )}
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/habits/${habit.id}/edit`}
              className="text-sm text-blue-600 underline"
            >
              編集
            </Link>
            <DeleteHabitButton id={habit.id} />
          </div>
        </li>
      ))}
    </ul>
  );
}

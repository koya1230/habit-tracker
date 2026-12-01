import { fetchHabits } from "@/app/lib/data";

export default async function HabitList() {
  const habits = await fetchHabits();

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
          <span> {habit.name} </span>
        </li>
      ))}
    </ul>
  );
}

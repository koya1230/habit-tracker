import { toggleCheck } from "@/app/lib/actions";

export default function CheckButton({
  habitId,
  date,
  checked,
}: {
  habitId: string;
  date: string;
  checked: boolean;
}) {
  const toggleCheckWithId = toggleCheck.bind(null, habitId, date, checked);

  return (
    <form action={toggleCheckWithId}>
      <button
        type="submit"
        aria-label={checked ? "チェックを外す" : "今日やった"}
        className={`flex h-6 w-6 items-center justify-center rounded border ${
          checked
            ? "border-green-600 bg-green-600 test-white"
            : "border-gray-400"
        }`}
      >
        {checked ? "✔︎" : ""}
      </button>
    </form>
  );
}

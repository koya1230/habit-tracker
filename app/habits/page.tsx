import { Suspense } from "react";
import Link from "next/link";
import { logout } from "@/app/lib/actions";
import HabitList from "../ui/habits/habit-list";

export default function Page() {
  return (
    <main className="mx-auto max-w-sm space-y-2 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">習慣</h1>
        <div className="flex items-center gap-3">
          <Link href="/records" className="text-sm text-blue-600 underline">
            記録
          </Link>
          <Link
            className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white"
            href="/habits/new"
          >
            + 追加
          </Link>
        </div>
      </div>

      <Suspense fallback={<p>読み込み中…</p>}>
        <HabitList />
      </Suspense>

      <form action={logout}>
        <button type="submit" className="text-sm text-grey-500 underline">
          ログアウト
        </button>
      </form>
    </main>
  );
}

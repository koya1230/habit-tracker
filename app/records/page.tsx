import { Suspense } from "react";
import Link from "next/link";
import RecordList from "../ui/records/record-list";

export default function Page() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">記録</h1>
        <Link href="/habits" className="text-sm text-blue-600 underline">
          ← 今日のチェック
        </Link>
      </div>

      <Suspense fallback={<p>読み込み中…</p>}>
        <RecordList />
      </Suspense>
    </main>
  );
}

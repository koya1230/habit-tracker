import { Suspense } from "react";
import { notFound } from "next/navigation";
import { fetchHabitById } from "@/app/lib/data";
import EditHabitForm from "@/app/ui/habits/edit-form";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">習慣を編集</h1>
      <Suspense fallback={<p>読み込み中…</p>}>
        <EditHabit params={params} />
      </Suspense>
    </main>
  );
}

async function EditHabit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const habit = await fetchHabitById(id);

  if (!habit) {
    notFound();
  }
  return <EditHabitForm habit={habit} />;
}

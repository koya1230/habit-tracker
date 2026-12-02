"use client";

import { deleteHabit } from "@/app/lib/actions";

export default function DeleteHabitButton({ id }: { id: string }) {
  const deleteHabitWithId = deleteHabit.bind(null, id);

  return (
    <form action={deleteHabitWithId} onSubmit={(event) => {
        if (!confirm('この習慣を削除しますか？チェックの記録も消えます。')){
            event.preventDefault();
        }
    }}>
        <button type="submit" className="text-sm text-red-600 underline">
            削除
        </button>
    </form>
  )
}

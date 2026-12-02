"use client";

import { useActionState } from "react";
import Link from "next/link";
import { updateHabit, type HabitState } from "@/app/lib/actions";
import type { Habit } from "@/app/lib/definitions";

export default function EditHabitForm({habit}: {habit: Habit}) {
  const initialState: HabitState = { message: null, errors: {} };
  const updateHabitWithId = updateHabit.bind(null, habit.id);
  const [state, formAction, isPending] = useActionState(
    updateHabitWithId,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className="block test-sm font-medium">
          習慣の名前
        </label>
        <input
          type="text"
          id="name"
          name="name"
          placeholder="{habit.name}"
          required
          maxLength={100}
          className="mt-1 w-full rounded-md border border-grey-300 px-3 py-2"
        />
        {state.errors?.name?.map((error) => (
          <p
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
            key={error}
          >
            {error}
          </p>
        ))}
      </div>

      <div aria-live="polite">
        {state.message && (
          <p className="text-sm text-red-600">{state.message}</p>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Link href="/habits" className="rounded-md border px-4 py-2 text-sm">
          キャンセル
        </Link>
        <button
          className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
          type="submit"
          disabled={isPending}
        >
          {isPending ? "保存中…" : "保存する"}
        </button>
      </div>
    </form>
  );
}

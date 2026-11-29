"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signup, type SignupState } from "@/app/lib/actions";

export default function SignupForm() {
  const initialState: SignupState = { message: null, errors: {} };
  const [state, formAction, isPending] = useActionState(signup, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <h1 className="text-2xl font-bold">新規登録</h1>

      <div>
        <label htmlFor="name" className="block text-sm font-medium">
          名前
        </label>
        <input
          type="text"
          id="name"
          className="mt-1 w-full rounded-md border border-grey-300 px-3 px-2"
          name="name"
          required
        />
        {state.errors?.name?.map((error) => (
          <p className="mt-1 text-sm text-red-600" key={error}>
            {error}
          </p>
        ))}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          メールアドレス
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          className="mt-1 w-full rounded-md border border-grey-300 px-3 px-2"
        />
        {state.errors?.email?.map((error) => (
          <p key={error} className="mt-1 text-sm text-red-600">
            {error}
          </p>
        ))}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          パスワード（６文字以上）
        </label>
        <input
          type="password"
          id="password"
          name="password"
          required
          minLength={6}
          className="mt-1 w-full rounded-md border border-grey-300 px-3 px-2"
        />
        {state.errors?.password?.map((error) => (
          <p key={error} className="mt-1 text-sm text-red-600">
            {error}
          </p>
        ))}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {isPending ? "登録中…" : "登録する"}
      </button>

      <div aria-live="polite">
        {state.message && (
          <p className="text-sm text-red-600"> {state.message} </p>
        )}
      </div>

      <p className="text-sm">
        すでにアカウントをお持ちの方は{""}
        <Link href={"/login"} className="text-blue-600 underline">
          ログイン
        </Link>
      </p>
    </form>
  );
}

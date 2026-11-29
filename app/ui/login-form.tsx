"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { authenticate } from "../lib/actions";

export default function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/habits";
  const [errorMessage, formAction, isPending] = useActionState(
    authenticate,
    undefined
  );

  return (
    <form action={formAction} className="space-y-4">
      <h1 className="text-2xl font-bold">ログイン</h1>

      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          メールアドレス
        </label>
        <input
          type="email"
          name="email"
          id="email"
          required
          className="mt-1 w-full rounded-md border border-grey-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          パスワード
        </label>
        <input
          type="password"
          id="password"
          name="password"
          required
          minLength={6}
          className="mt-1 w-full rounded-md border border-grey-300 px-3 py-2"
        />
      </div>

      <input type="hidden" name="redirectTo" value={callbackUrl} />

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {isPending ? "ログイン中…" : "ログイン"}
      </button>

      <div aria-live="polite">
        {errorMessage && (
          <p className="text-sm text-red-600"> {errorMessage} </p>
        )}
      </div>

      <p className="text-sm">
        アカウントをお持ちでない方は{" "}
        <Link href="/signup" className="text-blue-600 underline">
          新規登録
        </Link>
      </p>
    </form>
  );
}

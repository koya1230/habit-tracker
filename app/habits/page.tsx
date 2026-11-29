import { Suspense } from 'react';
import { auth } from '@/auth';
import { logout } from '@/app/lib/actions';
import { getCurrentUserId } from '@/app/lib/session';

export default function Page() {
  return (
    <main className="mx-auto max-w-sm space-y-2 p-6">
      <Suspense fallback={<p>読み込み中…</p>}>
        <UserInfo />
      </Suspense>

      <form action={logout}>
        <button type="submit" className="rounded-md border px-3 py-1 text-sm">
          ログアウト
        </button>
      </form>
    </main>
  );
}

async function UserInfo() {
  const session = await auth();
  const userId = await getCurrentUserId();

  return (
    <>
      <p>
        ログイン中:{session?.user?.name}({session?.user?.email})
      </p>
      <p className="text-sm text-gray-500">id:{userId}</p>
    </>
  );
}
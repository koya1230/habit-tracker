import { auth } from "@/auth";
import { logout } from "../lib/actions";
import { getCurrentUserId } from "../lib/session";

export default async function Page() {
  const session = await auth();
  const userId = getCurrentUserId();

  return (
    <main className="mx-auto max-w-sm space-y-2 p-6">
      <p>
        ログイン中:{session?.user?.name}({session?.user?.email})
      </p>
      <p className="text-sm text-grey-500">id:{userId} </p>

      <form action={logout}>
        <button type="submit" className="rounded-md border px-3 py-1 text-sm">
          ログアウト
        </button>
      </form>
    </main>
  );
}

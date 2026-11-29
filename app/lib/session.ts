import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function getCurrentUserId() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/login");
  }

  return userId;
}

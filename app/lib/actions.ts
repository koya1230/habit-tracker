"use server";

import { signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";
import { string, z } from "zod";
import bcrypt from "bcrypt";
import postgres from "postgres";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "./session";
import { getToday } from "./date";

const sql = postgres(process.env.POSTGRES_URL!, { ssl: "require" });

export async function authenticate(
  prevState: string | undefined,
  formData: FormData
) {
  try {
    await signIn("credentials", formData);
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return "メールアドレスかパスワードが違います。";
      }
      return "ログイン中に問題が起きました。もう一度お試しください。";
    }
    throw error;
  }
}

//=======新規登録=========

const SignupSchema = z.object({
  name: z.string().trim().min(1, { message: "名前を入力してください。" }),
  email: z
    .string()
    .trim()
    .email({ message: "メールアドレスの形が正しくありません。" }),
  password: z
    .string()
    .min(6, { message: "パスワードは６文字以上にしてください。" }),
});

export type SignupState = {
  errors?: {
    name?: string[];
    email?: string[];
    password?: string[];
  };
  message?: string | null;
};

export async function signup(
  prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  //①入力チェック
  const validated = SignupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      message: "入力内容を確認してください。",
    };
  }

  const { name, email, password } = validated.data;

  //⓶ 同じメールの人がいないか
  const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
  if (existing.length > 0) {
    return {
      errors: { email: ["このメールアドレスはすでに登録されています。"] },
      message: null,
    };
  }

  //③パスワードをハッシュ化
  const hashedPassword = await bcrypt.hash(password, 10);

  //④保存
  try {
    await sql`
    insert into users (name, email, password)
    values (${name}, ${email}, ${hashedPassword})
    `;
  } catch (error) {
    console.error("Failed to create user:", error);
    return { message: "登録中に問題が起きました。もう一度お試しください。" };
  }

  //⑤そのままログインして/habitsへ
  await signIn("credentials", { email, password, redirectTo: "/habits" });
  return {};
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}

//=======ここから習慣============

const HabitSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "習慣の名前を入力してください。" })
    .max(100, { message: "100文字以内にしてください。" }),
});

export type HabitState = {
  errors?: {
    name?: string[];
  };
  message?: string | null;
};

export async function createHabit(
  prevState: HabitState,
  formData: FormData
): Promise<HabitState> {
  //① 今の人のid
  const userId = await getCurrentUserId();

  //② 入力チェック
  const validated = HabitSchema.safeParse({
    name: formData.get("name"),
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      message: "入力内容を確認してください。",
    };
  }

  const { name } = validated.data;

  //③ 保存
  try {
    await sql`
      insert into habits (user_id, name)
      values (${userId},${name})
      `;
  } catch (error) {
    console.error("Database Error:", error);
    return {
      message: "習慣の読み込みに失敗しました。もう一度お試しください。",
    };
  }

  //④一覧を作り直しえて、一覧に戻る。
  revalidatePath("/habits");
  redirect("/habits");
}

export async function updateHabit(
  id: string,
  prevState: HabitState,
  formData: FormData
): Promise<HabitState> {
  const userId = await getCurrentUserId();

  const validated = HabitSchema.safeParse({
    name: formData.get("name"),
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      message: "入力内容を確認してください。",
    };
  }

  const { name } = validated.data;

  try {
    const result = await sql`
    update habits
    set name = ${name}
    where id = ${id} and user_id = ${userId}
    `;
    if (result.count === 0) {
      return { message: "この習慣は見つかりませんでした。" };
    }
  } catch (error) {
    console.error("Database Error:", error);
    return { message: "習慣の更新に失敗しました。もう一度お試しください。" };
  }

  revalidatePath("/habits");
  redirect("/habits");
}

export async function deleteHabit(id: string) {
  const userId = await getCurrentUserId();

  if (!z.uuid().safeParse(id).success) {
    return;
  }

  try {
    await sql`
    delete from habits
    where id = ${id} and user_id = ${userId}
    `;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("習慣の削除に失敗しました。");
  }

  revalidatePath("/habits");
}

export async function toggleCheck(
  habitId: string,
  date: string,
  checked: boolean
) {
  console.log('toggleCheck:', habitId, date, checked);
  const userId = await getCurrentUserId();

  if (!z.uuid().safeParse(habitId).success) {
    console.log('止まった:uuid');
    return;
  }
  if (!z.iso.date().safeParse(date).success) {
    console.log('止まった:date の形');
    return;
  }

  const today = getToday();
  console.log('today:', today);

  if (date > today) {
    console.log('止まった:未来の日');
    return;
  }
  try {
    if (checked) {
      await sql`
    delete from checks
    where habit_id = ${habitId}
      and date = ${date}::date
      and habit_id in (select id from habits where user_id = ${userId})
      `;
    } else {
      await sql`
    insert into checks (habit_id, date)
    select id, ${date}::date
    from habits
    where id = ${habitId} and user_id = ${userId}
    on conflict (habit_id, date) do nothing
    `;
    }
    console.log('SQL 実行した');
  }
  catch (error) {
    console.error("Database Error:", error);
    throw new Error("チェックの保存に失敗しました。");
  }
  revalidatePath("/habits");
  revalidatePath("/records");
}

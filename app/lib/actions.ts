"use server";

import { signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";
import { z } from "zod";
import bcrypt from "bcrypt";
import postgres from "postgres";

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

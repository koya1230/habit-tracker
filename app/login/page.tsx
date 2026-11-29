import { Suspense } from "react";
import LoginForm from "../ui/login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-sm p-6">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}

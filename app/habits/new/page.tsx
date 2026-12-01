import CreateHabitForm from "../../ui/habits/create-form";

export default function Page() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">習慣を追加</h1>
      <CreateHabitForm />
    </main>
  );
}

import { fetchRecords } from "@/app/lib/data";
import { formatDate } from "@/app/lib/data";
import CheckButton from "../habits/check-button";

export default async function RecordList() {
    const records = await fetchRecords();

    if (records.length === 0) {
        return <p className="text-sm test-gray-500">まだ記録がありません。</p>
    }

    return (
        <ul className="space-y-4">
            {records.map((day) => {
                const doneCount = day.habits.filter((h) => h.checked).length;

                return (
                    <li key={day.date} className="rounded-md border p-3">
                        <div className="flex items-center justify-between">
                            <h2 className="font-bold">{formatDate(day.date)}</h2>
                            <span className="text-sm text-gray-500">
                                {doneCount}/{day.habits.length}
                            </span>
                        </div>
                        <ul className="mt-2 space-y-1">
                            {day.habits.map((habit) => (
                                <li key={habit.id} className="flex items-center gap-3"><CheckButton habitId={habit.id} date={day.date} checked={habit.checked}/>
                                <span>{habit.name} </span>
                                </li>
                            ))}
                        </ul>
                    </li>
                );
             })}
        </ul>
    );
}
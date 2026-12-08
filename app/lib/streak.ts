import { addDays } from "./date";

export function calcStreak(dates: string[], today:string){
    const done = new Set(dates);
    let day = done.has(today) ? today : addDays(today, -1);
    let streak = 0;
    
    while (done.has(day)){
        streak++;
        day = addDays(day, -1);
    }
    return streak;
}
export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
};

export type Habit = {
  id: string;
  user_id: string;
  name: string;
  created_at: Date;
};

export type HabitWithCheck = Habit & {
  checked_today: boolean;
  streak: number;
};

export type RecordHabit = {
  id: string;
  name: string;
  checked: boolean;
};

export type DayRecord = {
  date: string;
  habits: RecordHabit[];
};

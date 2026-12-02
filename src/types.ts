export type Measurement = { id: string; date: string; weight?: number; waist?: number; sleepHours?: number; note?: string };
export type DayRecord = { habits: string[]; notes: string };
export type AppData = { version: number; startDate: string; measurements: Measurement[]; days: Record<string, DayRecord>; sleepLogs: Record<string, number> };
export type Tab = "overview" | "daily" | "body" | "sleep" | "plan";

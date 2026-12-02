import type { AppData } from "../types";

const KEY = "personal-health-os-v2";
const LEGACY_KEY = "90day-health-tracker-v1";
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-"); };
export const initialData: AppData = { version: 2, startDate: today(), measurements: [], days: {}, sleepLogs: {} };

export function loadData(): AppData {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return { ...initialData, ...JSON.parse(saved) };
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const old = JSON.parse(legacy);
      const ids = ["sleep", "protein", "plants", "water", "movement", "meals", "health"];
      const migrated: AppData = {
        ...initialData,
        startDate: old.startDate || initialData.startDate,
        measurements: Array.isArray(old.measurements) ? old.measurements.map((m: any) => ({
          id: crypto.randomUUID(), date: m.date, weight: m.weight || undefined,
          waist: m.waist || undefined, sleepHours: m.sleep || undefined, note: m.note || ""
        })) : [],
        days: Object.fromEntries(Object.entries(old.days || {}).map(([date, raw]: [string, any]) => [
          date, { habits: (raw.habits || []).map((n: number) => typeof n === "number" ? ids[n] : n).filter(Boolean), notes: raw.notes || "" }
        ]))
      };
      localStorage.setItem(KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch (error) { console.warn("Unable to read saved health data", error); }
  return initialData;
}

export function saveData(data: AppData) { localStorage.setItem(KEY, JSON.stringify(data)); }
export function exportBackup(data: AppData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href = url; a.download = "personal-health-backup.json"; a.click(); URL.revokeObjectURL(url);
}
export function exportCsv(data: AppData) {
  const rows = [["Date", "Weight kg", "Waist inches", "Sleep hours", "Notes"], ...data.measurements.map(m => [m.date, m.weight ?? "", m.waist ?? "", m.sleepHours ?? "", m.note ?? ""])];
  const csv = rows.map(row => row.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); const a = document.createElement("a");
  a.href = url; a.download = "health-measurements.csv"; a.click(); URL.revokeObjectURL(url);
}

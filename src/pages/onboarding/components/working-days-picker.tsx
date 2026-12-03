import { cn } from "@/utils/utils";
import type { WorkingSchedule } from "@/utils/lib/types/onboarding.types";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export default function WorkingDaysPicker({ value, onChange }: { value: WorkingSchedule; onChange: (value: WorkingSchedule) => void }) {
  const toggle = (day: string) => onChange({ ...value, days: value.days.includes(day) ? value.days.filter(item => item !== day) : [...value.days, day] });
  return <div className="space-y-4"><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{days.map(day => <button key={day} type="button" onClick={() => toggle(day)} className={cn("rounded border px-3 py-2 text-left text-sm transition-colors", value.days.includes(day) ? "border-[#3C329D] bg-[#3C329D] text-white" : "border-[#DFDFEA] bg-white text-[#514A68] hover:border-[#3C329D]")}>{day}</button>)}</div><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-[#363146]">Start time<input type="time" value={value.startTime} onChange={e => onChange({ ...value, startTime: e.target.value })} className="mt-2 w-full rounded border border-[#DFDFEA] px-3 py-2 font-normal" /></label><label className="text-sm font-semibold text-[#363146]">End time<input type="time" value={value.endTime} onChange={e => onChange({ ...value, endTime: e.target.value })} className="mt-2 w-full rounded border border-[#DFDFEA] px-3 py-2 font-normal" /></label></div></div>;
}

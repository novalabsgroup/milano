"use client";

import { useEffect, useState } from "react";
import { hours } from "@/data/site";
import { fmtTime } from "./time";

export { fmtTime };

/** Current weekday (0 = Sunday) and minutes since midnight in Herzogenrath, whatever the visitor's timezone. */
function berlinNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export type OpenStatus = { open: boolean; day: number; label: string; detail: string };

export function getStatus(): OpenStatus {
  const { day, minutes } = berlinNow();
  const today = hours[day].slots;
  const current = today.find(([a, b]) => minutes >= a && minutes < b);
  if (current) {
    const left = current[1] - minutes;
    return { open: true, day, label: "Jetzt geöffnet", detail: left <= 45 ? `schließt um ${fmtTime(current[1])}` : `bis ${fmtTime(current[1])} Uhr` };
  }
  const later = today.find(([a]) => a > minutes);
  if (later) return { open: false, day, label: "Gerade geschlossen", detail: `öffnet heute um ${fmtTime(later[0])}` };
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const first = hours[d].slots[0];
    if (first) return { open: false, day, label: "Gerade geschlossen", detail: `öffnet ${i === 1 ? "morgen" : hours[d].day} um ${fmtTime(first[0])}` };
  }
  return { open: false, day, label: "Geschlossen", detail: "" };
}

/** Live open/closed status. Null on the server and first paint so the HTML matches, then refreshed every minute. */
export function useOpenStatus() {
  const [status, setStatus] = useState<OpenStatus | null>(null);
  useEffect(() => {
    setStatus(getStatus());
    const t = setInterval(() => setStatus(getStatus()), 60_000);
    return () => clearInterval(t);
  }, []);
  return status;
}

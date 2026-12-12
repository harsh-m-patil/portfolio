export const timeZone = "Asia/Kolkata";

// The first hour of each local color palette, in IST.
const periods = [
  [0, "night"],
  [6, "dawn"],
  [8, "morning"],
  [12, "afternoon"],
  [17, "sunset"],
  [19, "night"],
] as const;

export function periodAt(hour: number) {
  return periods.filter(([start]) => start <= hour).at(-1)?.[1] ?? "night";
}

// Default to a light palette on first paint; time sync happens in ThemeSwitch.
export const initialPalette = `document.documentElement.dataset.period="morning"`;

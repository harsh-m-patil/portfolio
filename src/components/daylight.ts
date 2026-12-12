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

// Apply the same schedule before paint, including on statically generated pages.
export const initialPalette = `(() => {
  const hour = Number(new Intl.DateTimeFormat("en-GB", {timeZone:"${timeZone}", hour:"2-digit", hourCycle:"h23"}).format(new Date()));
  const root = document.documentElement;
  root.dataset.period = ${JSON.stringify(Array.from({ length: 24 }, (_, hour) => periodAt(hour)))}[hour];
})()`;

"use client";

import { useEffect, useState } from "react";
import { periodAt, timeZone } from "./daylight";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  hour: "2-digit",
  hourCycle: "h23",
});

const followTimeKey = "follow-kolhapur-time";

function readFollowTime() {
  try {
    return localStorage.getItem(followTimeKey) === "1";
  } catch {
    return false;
  }
}

function writeFollowTime(follow: boolean) {
  try {
    if (follow) localStorage.setItem(followTimeKey, "1");
    else localStorage.removeItem(followTimeKey);
  } catch {}
}

export function ThemeSwitch() {
  const [period, setPeriod] = useState<ReturnType<typeof periodAt>>("morning");
  const [followTime, setFollowTime] = useState(readFollowTime);
  useEffect(() => {
    if (!followTime) {
      document.documentElement.dataset.period =
        period === "night" ? "night" : "morning";
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    let previous: ReturnType<typeof periodAt> | undefined;
    function sync() {
      clearTimeout(timer);
      const now = new Date();
      const next = periodAt(Number(clock.format(now)));
      const { dataset } = document.documentElement;
      if (previous !== next) {
        previous = next;
        dataset.period = next;
        setPeriod(next);
      }
      timer = setTimeout(sync, 60000 - (now.getTime() % 60000));
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [followTime, period]);
  const label = followTime
    ? period === "night"
      ? "Preview daylight"
      : "Preview night"
    : period === "night"
      ? "Preview daylight"
      : "Preview night";
  function toggle() {
    if (followTime) {
      const preview = period === "night" ? "morning" : "night";
      document.documentElement.dataset.period = preview;
      writeFollowTime(false);
      setFollowTime(false);
      setPeriod(preview);
      return;
    }
    const next = period === "night" ? "morning" : "night";
    document.documentElement.dataset.period = next;
    setPeriod(next);
  }
  function followKolhapurTime() {
    writeFollowTime(true);
    setFollowTime(true);
  }
  return (
    <button
      className="theme"
      type="button"
      aria-label={label}
      title={`${label}. Double-click to follow Kolhapur time.`}
      onClick={toggle}
      onDoubleClick={followKolhapurTime}
    >
      <svg width="22" height="22" viewBox="0 0 16 16" aria-hidden="true">
        <path
          fill="currentColor"
          d="M5 1h5v1H8v2H7v4h1v2h2v1h4v-1h1v2h-1v1h-2v1h-2v1H5v-1H3v-2H2v-2H1V6h1V4h1V3h2z"
        />
        <path fill="var(--accent)" d="M12 3h1v1h1v1h-1v1h-1V5h-1V4h1z" />
      </svg>
      <svg width="22" height="22" viewBox="0 0 16 16" aria-hidden="true">
        <path
          fill="#ffbc69"
          d="M6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1zM7 0h2v2H7zm0 14h2v2H7zM0 7h2v2H0zm14 0h2v2h-2zM2 2h2v2H2zm10 0h2v2h-2zM2 12h2v2H2zm10 0h2v2h-2z"
        />
      </svg>
    </button>
  );
}

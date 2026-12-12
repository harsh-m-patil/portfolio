"use client";

import { useEffect, useState } from "react";

import { timeZone } from "./daylight";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  hour: "2-digit",
  minute: "2-digit",
});

export function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function update() {
      setTime(clock.format(new Date()));
      timer = setTimeout(update, 60000 - (Date.now() % 60000));
    }
    update();
    return () => clearTimeout(timer);
  }, []);
  return <time>{time} IST</time>;
}

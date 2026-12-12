function angles(count: number, step: number) {
  return Array.from({ length: count }, (_, i) => i * step);
}
export function Diagram({ pattern }: { pattern: "orbit" | "wave" | "fan" }) {
  return (
    <svg
      viewBox="0 0 180 85"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      {pattern === "orbit"
        ? angles(13, 9).map((angle, i) => (
            <ellipse
              key={angle}
              style={{ animationDelay: `${i * 18}ms` }}
              cx={54 + (angle * 2) / 3}
              cy={42}
              rx="27"
              ry="38"
              transform={`rotate(${angle} ${54 + (angle * 2) / 3} 42)`}
            />
          ))
        : pattern === "wave"
          ? angles(10, 4).map((angle, i) => (
              <path
                key={angle}
                style={{ animationDelay: `${i * 18}ms` }}
                d="M10 60C60 -28 120 132 170 22"
                transform={`rotate(${angle - 18} 90 42)`}
              />
            ))
          : angles(12, 8).map((angle, i) => (
              <rect
                key={angle}
                style={{ animationDelay: `${i * 18}ms` }}
                x="64"
                y="16"
                width="52"
                height="52"
                transform={`translate(${angle - 44}) rotate(${angle} 90 42)`}
              />
            ))}
    </svg>
  );
}

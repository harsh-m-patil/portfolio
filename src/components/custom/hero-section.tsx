import { Mail, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

// Project a tilted torus into a character buffer, keeping the nearest surface.
function renderTorus() {
  const width = 80;
  const height = 36;
  const cells = Array<string>(width * height).fill(" ");
  const depth = new Float64Array(cells.length).fill(-Infinity);
  const ramp = ".:+*oO0#%@";
  for (let u = 0; u < Math.PI * 2; u += 0.014) {
    for (let v = 0; v < Math.PI * 2; v += 0.032) {
      const radius = 1.42 + 0.66 * Math.cos(v);
      const x = radius * Math.cos(u);
      const y = radius * Math.sin(u);
      const z = 0.66 * Math.sin(v);
      const tilted = y * 0.55 - z * 0.835;
      const distance = y * 0.835 + z * 0.55;
      const col = Math.round(39.5 + (x * 0.85 - tilted * 0.527) * 18);
      const row = Math.round(17.5 + (x * 0.527 + tilted * 0.85) * 9);
      const index = row * width + col;
      if (distance <= depth[index]) continue;
      depth[index] = distance;
      const light = 0.48 - 0.42 * Math.cos(u) * Math.cos(v) + 0.4 * Math.sin(v);
      cells[index] =
        ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light * 9)))];
    }
  }
  return Array.from({ length: height }, (_, row) =>
    cells.slice(row * width, (row + 1) * width).join(""),
  ).join("\n");
}
const torus = renderTorus();

export function HeroSection() {
  return (
    <header className="intro">
      <div>
        <p className="eyebrow flex items-center gap-3">
          <span className="h-px w-7 bg-current" />
          Software engineer
        </p>
        <h1>
          Harshwardhan
          <br />
          Patil<span className="text-muted-foreground">.</span>
        </h1>
        <p className="intro-meta">
          <MapPin aria-hidden="true" size={17} /> Bengaluru, India
        </p>
        <p className="intro-copy">
          I build model deployment and inference systems at{" "}
          <a
            className="company-pill"
            href="https://www.swiggy.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              src="/swiggy-com-logo.svg"
              width={18}
              height={18}
              alt=""
              className="size-[1.1em]"
            />
            Swiggy
          </a>
          , and full-stack apps and AI tools on the side.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <Link className="action primary" href="#work">
            View experience
          </Link>
          <Link className="action" href="#contact">
            <Mail size={15} />
            Get in touch
          </Link>
        </div>
      </div>
      <div className="plot" aria-hidden="true">
        <pre>{torus}</pre>
        <span className="plot-label">torus.ascii</span>
      </div>
    </header>
  );
}

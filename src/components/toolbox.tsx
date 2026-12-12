import { skillGroups } from "@/data/profile";

import { Workstation } from "./workstation";

export function Toolbox() {
  return (
    <section id="tools">
      <h2>Tools I use</h2>
      <div className="toolbox">
        <Workstation model="stack" />
        <dl>
          {skillGroups.map(({ label, skills }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{skills.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

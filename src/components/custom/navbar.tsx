import Link from "next/link";
import { ModeToggle } from "./mode-toggle";

export function Navbar() {
  return (
    <header className="border-b border-border">
      <nav className="site-nav frame" aria-label="Main navigation">
        <Link className="brand" href="/" aria-label="Harshwardhan Patil, home">
          <b aria-hidden="true">hp</b>
          <span>harshmpatil</span>
        </Link>
        <div className="nav-links">
          <Link href="/#work">Experience</Link>
          <Link href="/#projects">Projects</Link>
          <Link href="/blogs">Writing</Link>
        </div>
        <div className="nav-tools">
          <ModeToggle />
        </div>
      </nav>
    </header>
  );
}

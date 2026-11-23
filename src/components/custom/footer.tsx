export function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 font-mono text-xs text-muted-foreground">
      <p>&copy; {new Date().getFullYear()} Harshwardhan Patil</p>
      <a
        href="https://github.com/harsh-m-patil/portfolio"
        target="_blank"
        rel="noreferrer"
        className="underline-offset-4 hover:text-foreground hover:underline"
      >
        Portfolio source
      </a>
    </footer>
  );
}

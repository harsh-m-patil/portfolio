import Image from "next/image";
import Link from "next/link";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function HeroSection() {
  return (
    <header className="pt-9 pb-8 sm:pt-14 sm:pb-11">
      <h1 className="text-balance text-[clamp(2.25rem,6vw,4.25rem)] leading-[1.05] font-semibold tracking-[-0.065em]">
        Harshwardhan Patil
      </h1>

      <div className="mt-6 grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6">
        <p className="pt-1 font-mono text-xs text-muted-foreground">
          Software engineer
        </p>
        <div>
          <p className="max-w-prose text-base leading-relaxed text-muted-foreground">
            I’m a developer from Kolhapur, working on model deployment and
            inference at{" "}
            <Tooltip delayDuration={220}>
              <TooltipTrigger asChild>
                <a
                  href="https://www.swiggy.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-muted py-0.5 pr-2 pl-1 leading-5 text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <Image
                    src="/swiggy.jpeg"
                    alt=""
                    width={16}
                    height={16}
                    className="size-4 rounded-sm object-cover"
                  />
                  Swiggy
                </a>
              </TooltipTrigger>
              <TooltipContent
                side="top"
                sideOffset={10}
                aria-label="Food and grocery delivery at swiggy.com"
                className="w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover p-0 text-left text-popover-foreground shadow-lg [&_svg]:bg-popover [&_svg]:fill-popover"
              >
                <span className="grid place-items-center rounded-t-xl bg-orange-600 px-4 py-5">
                  <Image
                    src="/swiggy.jpeg"
                    alt=""
                    width={48}
                    height={48}
                    className="size-12 rounded-lg object-cover"
                  />
                </span>
                <span className="block space-y-1 px-3 py-3">
                  <span className="block text-sm font-semibold">Swiggy</span>
                  <span className="block text-muted-foreground">
                    Order food from local restaurants and groceries through
                    Instamart.
                  </span>
                  <span className="block pt-1 font-mono text-muted-foreground">
                    swiggy.com
                  </span>
                </span>
              </TooltipContent>
            </Tooltip>{" "}
            in Bengaluru. I also build full-stack apps and AI tools.
          </p>

          <nav
            aria-label="On this page"
            className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium"
          >
            <Link href="#work" className="underline-offset-4 hover:underline">
              Work
            </Link>
            <Link
              href="#projects"
              className="underline-offset-4 hover:underline"
            >
              Projects
            </Link>
            <Link
              href="#writing"
              className="underline-offset-4 hover:underline"
            >
              Writing
            </Link>
            <Link
              href="#contact"
              className="underline-offset-4 hover:underline"
            >
              Contact
            </Link>
          </nav>

          <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-orange-500"
            />
            Available for new opportunities
          </p>
        </div>
      </div>
    </header>
  );
}

"use client";

import Image from "next/image";
import { useRef } from "react";

export function SwiggyLink({ children }: { children: React.ReactNode }) {
  const postcard = useRef<HTMLSpanElement>(null);

  return (
    <>
      <a
        href="https://www.swiggy.com/"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") postcard.current?.showPopover();
        }}
        onPointerLeave={(event) => {
          if (
            event.pointerType === "mouse" &&
            !event.currentTarget.matches(":focus-visible")
          ) {
            postcard.current?.hidePopover();
          }
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible"))
            postcard.current?.showPopover();
        }}
        onBlur={() => postcard.current?.hidePopover()}
      >
        <Image src="/swiggy-com-logo.svg" alt="" width={46} height={46} />{" "}
        Swiggy
      </a>
      <span
        ref={postcard}
        popover="auto"
        className="postcard delivery"
        aria-hidden="true"
      >
        {children}
        <span className="postcard-caption">
          On the way <span lang="kn">ಬೆಂಗಳೂರು</span>
        </span>
      </span>
    </>
  );
}

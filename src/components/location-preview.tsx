"use client";

import { MapPin } from "lucide-react";
import { useRef } from "react";
import { location } from "@/data/profile";

export function LocationPreview({ children }: { children: React.ReactNode }) {
  const postcard = useRef<HTMLElement>(null);

  return (
    <div
      className="location-preview"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") postcard.current?.showPopover();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") postcard.current?.hidePopover();
      }}
    >
      <button type="button" popoverTarget="rankala">
        <MapPin size={16} />
        From {location}
      </button>
      <figure ref={postcard} id="rankala" popover="auto" className="postcard">
        {children}
      </figure>
    </div>
  );
}

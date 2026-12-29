"use client";

import { Slot as SlotPrimitive } from "radix-ui";
import React from "react";

const Slot = SlotPrimitive.Slot;

import { cn } from "@/lib/utils";

function Panel({ className, id, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      id={id}
      data-slot="panel"
      className={cn(
        "relative border-b border-foreground/[0.08] px-4 py-8 sm:py-11 md:px-2",
        className
      )}
      {...props}
    />
  );
}

function PanelHeader({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="panel-header"
      className={cn("relative mb-6", className)}
      {...props}
    />
  );
}

function PanelTitle({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"h2"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "h2";

  return (
    <Comp
      data-slot="panel-title"
      className={cn(
        "font-serif text-[clamp(1.9rem,7vw,2.375rem)] leading-[1.15] font-semibold tracking-[-0.02em] text-foreground",
        className
      )}
      {...props}
    />
  );
}

/** One quiet line under a title, as in the intro. */
function PanelNote({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn("mt-1.5 text-[15px] text-foreground/62", className)}
      {...props}
    />
  );
}

function PanelContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="panel-body"
      className={cn("relative", className)}
      {...props}
    />
  );
}

export { Panel, PanelContent, PanelHeader, PanelNote, PanelTitle };

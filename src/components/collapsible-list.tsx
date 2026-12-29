"use client";

import { Slot as SlotPrimitive } from "radix-ui";
import React from "react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import { PixelIcon } from "./pixel-icon";

const Slot = SlotPrimitive.Slot;

export function CollapsibleList<T>({
  items,
  max = 3,
  className,
  keyExtractor,
  renderItem,
}: {
  items: T[];
  max?: number;
  /** Layout of the rows, applied to the visible and the expanded group. */
  className?: string;
  keyExtractor?: (item: T) => string;
  renderItem: (item: T) => React.ReactNode;
}) {
  return (
    <Collapsible>
      <div className={className}>
        {items.slice(0, max).map((award, index) => (
          <Slot
            key={
              typeof keyExtractor === "function" ? keyExtractor(award) : index
            }
            className=""
          >
            {renderItem(award)}
          </Slot>
        ))}
      </div>

      <CollapsibleContent className={className}>
        {items.slice(max).map((award, index) => (
          <Slot
            key={
              typeof keyExtractor === "function"
                ? keyExtractor(award)
                : max + index
            }
            className=""
          >
            {renderItem(award)}
          </Slot>
        ))}
      </CollapsibleContent>

      {items.length > max && (
        <CollapsibleTrigger
          className="quiet-action group/more mt-2"
          data-direction="down"
        >
          <span className="group-data-[state=open]/more:hidden">show more</span>
          <span className="hidden group-data-[state=open]/more:inline">
            show less
          </span>
          <span className="transition-transform group-data-[state=open]/more:rotate-180">
            <PixelIcon name="chevron" />
          </span>
        </CollapsibleTrigger>
      )}
    </Collapsible>
  );
}

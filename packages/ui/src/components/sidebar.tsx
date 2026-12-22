"use client";

import type { ComponentProps } from "react";
import { cn } from "../lib/utils.js";
import { Button } from "./button.js";

export function Sidebar({ className, ...props }: ComponentProps<"nav">) {
  return (
    <nav
      data-slot="sidebar"
      className={cn(
        "grid content-start gap-1 rounded-xl border bg-card p-2",
        className,
      )}
      {...props}
    />
  );
}

export function SidebarLink({
  className,
  "aria-current": current,
  ...props
}: ComponentProps<"a">) {
  return (
    <Button
      asChild
      variant={current && current !== "false" ? "secondary" : "ghost"}
      className={cn("w-full justify-start", className)}
    >
      <a data-slot="sidebar-link" aria-current={current} {...props} />
    </Button>
  );
}

"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card.js";

export function Widget({
  heading,
  description,
  action,
  children,
  ...props
}: ComponentProps<typeof Card> & {
  heading: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Card {...props} data-slot="widget">
      <CardHeader>
        <CardTitle>
          <h2>{heading}</h2>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

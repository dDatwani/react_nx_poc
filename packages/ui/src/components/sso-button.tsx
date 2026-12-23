"use client";

import { Button } from "./button.js";

export type SsoButtonProps = {
  status: "signed-out" | "signed-in";
  loginHref: string;
  logoutAction: string;
  signInLabel?: string;
  signOutLabel?: string;
};

export function SsoButton({
  status,
  loginHref,
  logoutAction,
  signInLabel = "Sign in with SSO",
  signOutLabel = "Sign out",
}: SsoButtonProps) {
  if (status === "signed-in") {
    return (
      <form action={logoutAction} method="post">
        <Button type="submit" variant="outline">
          {signOutLabel}
        </Button>
      </form>
    );
  }

  return (
    <Button asChild>
      <a href={loginHref}>{signInLabel}</a>
    </Button>
  );
}

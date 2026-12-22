import { Button } from "@react-nx-poc/ui/components/button";
import { Widget } from "@react-nx-poc/ui/components/widget";
import type { AccountState } from "./server";

export function AccountPage({
  account,
  signInFailed = false,
}: {
  account: AccountState;
  signInFailed?: boolean;
}) {
  return (
    <>
      <h1>Account</h1>
      <Widget heading="Single sign-on">
        {signInFailed && (
          <p role="alert">Sign-in could not be completed. Try again.</p>
        )}
        {account.status === "signed-in" && (
          <form action="/api/auth/logout" method="post">
            <p className="page-description">
              Signed in as <strong>{account.name}</strong>.
            </p>
            <Button type="submit" variant="outline">
              Sign out
            </Button>
          </form>
        )}
        {account.status === "signed-out" && (
          <Button asChild>
            <a href="/api/auth/login">Sign in with SSO</a>
          </Button>
        )}
        {account.status === "disabled" && (
          <p>SSO is disabled. See the README to enable it for this host.</p>
        )}
        {account.status === "unavailable" && (
          <p>SSO is unavailable. Check the host's environment settings.</p>
        )}
      </Widget>
    </>
  );
}

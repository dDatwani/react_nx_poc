import { SsoButton } from "@react-nx-poc/ui/components/sso-button";
import { Widget } from "@react-nx-poc/ui/components/widget";
import type { AccountState } from "../../../../sso/server";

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
          <p className="page-description">
            Signed in as <strong>{account.name}</strong>.
          </p>
        )}
        {(account.status === "signed-in" ||
          account.status === "signed-out") && (
          <SsoButton
            status={account.status}
            loginHref="/api/auth/login"
            logoutAction="/api/auth/logout"
          />
        )}
        {account.status === "disabled" && (
          <p>SSO is disabled. See the README to enable it for this host.</p>
        )}
        {account.status === "unavailable" && (
          <p>
            SSO is unavailable. Check the environment settings for this host.
          </p>
        )}
      </Widget>
    </>
  );
}

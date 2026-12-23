import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import Head from "next/head";
import { SsoButton } from "@react-nx-poc/ui/components/sso-button";
import { Widget } from "@react-nx-poc/ui/components/widget";
import { sso } from "../sso";

export const getServerSideProps = (async ({ req, res, query }) => ({
  props: {
    account: await sso.account(req, res),
    signInFailed: query.signin === "failed",
  },
})) satisfies GetServerSideProps;

export default function Account({
  account,
  signInFailed,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <>
      <Head>
        <title>Account | Next.js POC</title>
      </Head>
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

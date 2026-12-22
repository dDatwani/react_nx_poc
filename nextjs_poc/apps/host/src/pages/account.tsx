import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import Head from "next/head";
import { AccountPage } from "../../../../../sso/account";
import { sso } from "../sso";

export const getServerSideProps = (async ({ req, res, query }) => ({
  props: {
    account: await sso.account(req, res),
    signInFailed: query.signin === "failed",
  },
})) satisfies GetServerSideProps;

export default function Account(
  props: InferGetServerSidePropsType<typeof getServerSideProps>,
) {
  return (
    <>
      <Head>
        <title>Account | Next.js POC</title>
      </Head>
      <AccountPage {...props} />
    </>
  );
}

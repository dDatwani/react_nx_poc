import type { GetServerSideProps } from "next";
import Head from "next/head";
import { ComponentLab } from "../../../../../examples/component-lab";

export const getServerSideProps: GetServerSideProps = async () => ({
  props: {},
});

export default function ComponentLabPage() {
  return (
    <>
      <Head>
        <title>Component lab | Next.js POC</title>
      </Head>
      <ComponentLab />
    </>
  );
}

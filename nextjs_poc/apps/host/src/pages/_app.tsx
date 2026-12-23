import Link from "next/link";
import type { MouseEvent } from "react";
import type { AppProps } from "next/app";
import { SavedProductsCount } from "../components/SavedProductsCount";
import { StoreProvider } from "../store/store";
import { HostThemeControl } from "../../../../../shared/theme/HostThemeControl";
import { HostShell } from "../../../../shared/HostShell";
import "@react-nx-poc/ui/styles.css";
import "../../../../shared/catalog.css";
import "../../../../../examples/component-lab.css";

export default function App({ Component, pageProps, router }: AppProps) {
  // Next supplies the live Pages Router even when federation duplicates Link's context.
  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const { pathname, search, hash } = event.currentTarget;
    event.preventDefault();
    void router.push(pathname + search + hash);
  }

  return (
    <StoreProvider>
      <HostShell
        framework="Next.js"
        status={
          <>
            <SavedProductsCount />
            <HostThemeControl />
          </>
        }
        navigation={
          <>
            <Link href="/catalog" onClick={navigate}>
              Catalog
            </Link>
            <Link href="/reports" onClick={navigate}>
              Reports
            </Link>
            <Link href="/component-lab" onClick={navigate}>
              Component lab
            </Link>
            <Link href="/account" onClick={navigate}>
              Account
            </Link>
          </>
        }
      >
        <Component {...pageProps} />
      </HostShell>
    </StoreProvider>
  );
}

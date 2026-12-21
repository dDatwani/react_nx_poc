import type { AppProps } from "next/app";
import "@react-nx-poc/ui/styles.css";
import "../../../../shared/catalog.css";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <main className="frame content">
        <Component {...pageProps} />
      </main>
      <div id="modal-root" />
    </>
  );
}

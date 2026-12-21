import type { ReactNode } from "react";

export function HostShell({
  framework,
  children,
  status,
  navigation,
}: {
  framework: string;
  children: ReactNode;
  status?: ReactNode;
  navigation: ReactNode;
}) {
  return (
    <>
      <header className="site-header">
        <div className="frame header-inner">
          <strong>{framework} React POC</strong>
          <div className="header-tools">
            <nav aria-label="Demo pages">{navigation}</nav>
            {status}
          </div>
        </div>
      </header>
      <main className="frame content">{children}</main>
      <div id="modal-root" />
    </>
  );
}

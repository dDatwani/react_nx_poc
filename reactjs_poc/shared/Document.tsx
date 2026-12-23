import type { ReactNode } from "react";
import { themeInitScript } from "../../shared/theme/settings";

export function Document({
  title,
  data,
  children,
}: {
  title: string;
  data?: unknown;
  children: ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="stylesheet" href="/assets/styles.css" />
      </head>
      <body>
        <div id="app">{children}</div>
        <div id="modal-root" />
        {data !== undefined && (
          <script
            id="app-data"
            type="application/json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(data).replace(/</g, "\\u003c"),
            }}
          />
        )}
      </body>
    </html>
  );
}

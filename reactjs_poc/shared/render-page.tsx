import type { Response } from "express";
import type { ReactNode } from "react";
import { renderToPipeableStream } from "react-dom/server";

export function renderPage(
  response: Response,
  document: ReactNode,
  clientScript: string,
  status = 200,
) {
  const { pipe, abort } = renderToPipeableStream(document, {
    bootstrapScripts: [clientScript],
    onShellReady() {
      response.status(status).type("html");
      pipe(response);
    },
    onShellError() {
      response.status(500).type("text").send("The page could not be rendered.");
    },
    onError(error) {
      console.error("React server render failed", error);
    },
  });

  response.once("close", () => {
    if (!response.writableFinished) abort();
  });
}

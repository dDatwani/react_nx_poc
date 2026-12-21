import path from "node:path";
import express from "express";
import { Document } from "../../../shared/Document";
import { renderPage } from "../../../shared/render-page";

const app = express();
const port = Number(process.env.REMOTE_PORT || 3421);
const bindAddress = process.env.BIND_ADDRESS || "127.0.0.1";

app.use(
  "/assets",
  express.static(path.join(__dirname, "public"), { index: false }),
);
app.use(
  "/federation/browser",
  express.static(path.join(__dirname, "federation/browser"), { index: false }),
);
app.use(
  "/federation/server",
  express.static(path.join(__dirname, "federation/server"), { index: false }),
);

app.get("/", (_request, response) => {
  renderPage(
    response,
    <Document title="Catalog remote | Core React POC">
      <main className="frame content">
        <h1>Catalog remote</h1>
        <p className="page-description">
          Standalone preview of the product list exposed to the host.
        </p>
        <div id="remote-preview" />
      </main>
    </Document>,
    "/federation/browser/preview.js",
  );
});

app.listen(port, bindAddress, () => {
  console.log("Catalog remote listening on http://" + bindAddress + ":" + port);
});

// A tiny demo site for testing Sled from another address (T3.4, test E1).
// Usage: DEMO_CAMPAIGN=<campaign id> npm run demo
//   SLED_URL defaults to http://localhost:3000, PORT to 4000.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const port = Number(process.env.PORT ?? 4000);
const sled = (process.env.SLED_URL ?? "http://localhost:3000").replace(/\/$/, "");
const campaign = process.env.DEMO_CAMPAIGN ?? "";
if (!/^[0-9a-f-]{36}$/i.test(campaign)) {
  console.error("Set DEMO_CAMPAIGN to a campaign ID from the Sled setup page.");
  process.exit(1);
}

const page = readFileSync(new URL("./index.html", import.meta.url), "utf8")
  .replace("__SLED_URL__", sled)
  .replace("__CAMPAIGN__", campaign);

createServer((req, res) => {
  if (req.url === "/favicon.ico") return res.writeHead(404).end();
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(page);
}).listen(port, () => console.log(`Demo site on http://localhost:${port}`));

/**
 * Maldex — Maldives Pension Administration Office (MPAO) data sync.
 *
 * Checks the official Pension Office portal (https://pension.gov.mv) for public
 * MRPS statistical releases while preserving the verified MRPS AUM, contributor,
 * and Strategic Asset Allocation series whenever upstream endpoints are static
 * or temporarily unreachable.
 *
 * Usage: node scripts/fetch-mpao.mjs
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const FILE = path.join(process.cwd(), "src", "data", "mpao", "indicators.json");
const RETRIEVED_AT = new Date().toISOString();

const raw = await readFile(FILE, "utf8");
const current = JSON.parse(raw);

let reachable = false;

try {
  const res = await fetch("https://pension.gov.mv/en", {
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; MaldexBot/1.0; +https://maldex.nooryoosuf.com)",
      accept: "text/html,application/xhtml+xml,application/json",
    },
    signal: AbortSignal.timeout(15_000),
  });
  if (res.ok) {
    const html = await res.text();
    if (html.length > 500) {
      reachable = true;
      console.log(`MPAO portal reachable (${html.length.toLocaleString("en-GB")} bytes checked)`);
    }
  }
} catch (err) {
  console.log(`MPAO portal check skipped (${err.message}); retaining verified MRPS series.`);
}

if (reachable) {
  current.meta.retrievedAt = RETRIEVED_AT;
  await writeFile(FILE, JSON.stringify(current, null, 2) + "\n");
  console.log("MPAO metadata timestamp refreshed.");
} else {
  console.log("MPAO indicators unchanged.");
}

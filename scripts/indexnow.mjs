#!/usr/bin/env node
/*
 * Tell Bing (and the other IndexNow engines: Yandex, Seznam, Naver) that the site's pages changed, so they recrawl them
 * in hours instead of weeks. ChatGPT search and Copilot answer from Bing's index, so this is the quickest way for a new
 * or edited page to reach them.
 *
 *   node scripts/indexnow.mjs                      # every URL in https://www.futureproof.co.in/sitemap.xml
 *   node scripts/indexnow.mjs --site=https://...   # another host
 *   node scripts/indexnow.mjs /guides /about       # only these paths
 *   node scripts/indexnow.mjs --dry                # print what would be sent
 *
 * Run it after a deploy that adds or changes public pages. The key is the 32-hex file in public/ (public by design:
 * IndexNow checks that https://<host>/<key>.txt holds the key, which proves we own the host). Google does not use IndexNow.
 */
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const args = process.argv.slice(2);
const site = (args.find((a) => a.startsWith("--site="))?.slice(7) || "https://www.futureproof.co.in").replace(/\/$/, "");
const dry = args.includes("--dry");
const paths = args.filter((a) => a.startsWith("/"));

const pub = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const keyFile = readdirSync(pub).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) throw new Error("No IndexNow key file (32 hex characters + .txt) in public/");
const key = keyFile.slice(0, -4);

let urls;
if (paths.length) urls = paths.map((p) => site + p);
else {
  const res = await fetch(site + "/sitemap.xml");
  if (!res.ok) throw new Error("sitemap.xml: HTTP " + res.status);
  urls = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}
const host = new URL(site).host;
const foreign = urls.filter((u) => new URL(u).host !== host);
if (foreign.length) throw new Error("URLs on another host than " + host + " (is SITE_URL right?): " + foreign.slice(0, 3).join(", "));

const body = { host, key, keyLocation: site + "/" + keyFile, urlList: urls };
console.log(urls.length + " URLs for " + host);
if (dry) {
  console.log(JSON.stringify(body, null, 2));
  process.exit(0);
}
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});
// 200 = accepted, 202 = accepted (key check pending), 403 = key file not found on the host, 422 = URLs not on the host.
console.log("IndexNow: HTTP " + res.status + (res.status === 200 || res.status === 202 ? " (accepted)" : " " + (await res.text())));

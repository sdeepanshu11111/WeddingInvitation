#!/usr/bin/env node
/**
 * Pictures of the wedding page for the site: public/wedding-shots/<design>-1.webp … -5.webp, five phone screens of
 * /sample/<design> (the top, the functions, the way there, the story, the RSVP). The home page and /wedding-website show
 * them in a phone (components/site/PageShowcase.tsx, which names the design and the order). Re-run after changing the page's
 * look (components/wedding) or its sample text:
 *
 *   npm run dev            (in another terminal)
 *   node scripts/page-shots.mjs [design ...]        (sandhya-mahal when none is named)
 */
import puppeteer from "puppeteer";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const designs = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const origin = process.env.ORIGIN || "http://localhost:4321";
const outDir = path.resolve("public/wedding-shots");
/** Each screen: the section's own name in the page (data-sec, data-part or id), else the words of its heading. */
const SCREENS = [
  null, // the top
  ["functions|events", "function|celebrat|event|programme|schedule"],
  ["map|way|venue|place", "map|way|venue|find|reach|where"],
  ["story", "story|how we"],
  ["rsvp", "rsvp|join us|coming"],
];

await mkdir(outDir, { recursive: true });
const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--hide-scrollbars"] });
try {
  for (const id of designs.length ? designs : ["sandhya-mahal"]) {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 800, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
    await page.setRequestInterception(true);
    page.on("request", (r) => (/^(data|blob):/.test(r.url()) || new URL(r.url()).host === new URL(origin).host ? r.continue() : r.abort()));
    const res = await page.goto(origin + "/sample/" + id, { waitUntil: "networkidle0", timeout: 120000 });
    if (res.status() !== 200) throw new Error("/sample/" + id + " answered " + res.status());
    await page.addStyleTag({ content: ".sample-bar, .sample-tag, nextjs-portal { display: none !important } .sample { padding-bottom: 0 !important }" });
    // Down the page once, so everything that waits to be seen has arrived.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      await document.fonts.ready;
    });
    for (const [n, want] of SCREENS.entries()) {
      const found = await page.evaluate(
        (want, share) => {
          let y = 0;
          if (want) {
            const all = [...document.querySelectorAll("main [data-sec], main [data-part], main section[id]")];
            const named = all.find((e) => new RegExp("^(" + want[0] + ")$", "i").test(e.dataset.sec ?? e.dataset.part ?? e.id));
            const head = [...document.querySelectorAll("main h2, main h3")].find((e) => new RegExp(want[1], "i").test(e.textContent));
            const el = named ?? head?.closest("section") ?? head;
            y = el ? el.getBoundingClientRect().top + scrollY : (document.documentElement.scrollHeight - innerHeight) * share;
            scrollTo({ top: y, behavior: "instant" });
            return !!el;
          }
          scrollTo({ top: 0, behavior: "instant" });
          return true;
        },
        want,
        n / (SCREENS.length - 1),
      );
      await new Promise((r) => setTimeout(r, 1600)); // whatever fades in has done so
      await page.evaluate(() => Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => ((i.onload = i.onerror = r), setTimeout(r, 4000))))));
      const buf = await page.screenshot({ type: "webp", quality: 74 });
      await writeFile(path.join(outDir, id + "-" + (n + 1) + ".webp"), buf);
      console.log(id, n + 1, Math.round(buf.length / 1024) + " KB", found ? "" : "(section not found: taken by position)");
    }
    await page.close();
  }
} finally {
  await browser.close();
}

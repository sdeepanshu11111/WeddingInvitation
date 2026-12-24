#!/usr/bin/env node
/**
 * Link-preview pictures: public/og/<design>.jpg, 1200x630, the wide (16:9) version of the scene with the couple's names, in
 * the design's first palette. WhatsApp, Google and social apps show them for a site page (lib/seo.ts). Language versions
 * use their design's picture. Re-run with scripts/posters.mjs after changing a design's look or adding one:
 *
 *   npm run dev            (in another terminal)
 *   node scripts/og.mjs [--only=id,id2|pattern-*]
 */
import ffmpeg from "ffmpeg-static";
import puppeteer from "puppeteer";
import { spawn } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";

const only = process.argv.slice(2).find((a) => a.startsWith("--only="))?.split("=")[1]?.split(",");
const wanted = (t) => (only ? only.some((p) => new RegExp("^" + p.split("*").join(".*") + "$").test(t.id)) : !t.variantOf);
const origin = process.env.ORIGIN || "http://localhost:4321";
const outDir = path.resolve("public/og");
await mkdir(outDir, { recursive: true });

/** PNG in, JPEG out: Chrome's own JPEG capture sometimes drops SVG gradients. The top and bottom strips are cut to 1200x630. */
const toJpeg = (png, file) =>
  new Promise((ok, no) => {
    const p = spawn(ffmpeg, ["-y", "-loglevel", "error", "-f", "png_pipe", "-i", "-", "-vf", "scale=1200:675:flags=lanczos,crop=1200:630", "-q:v", "4", file]);
    p.on("error", no).on("close", (c) => (c ? no(new Error("ffmpeg " + c)) : ok()));
    p.stdin.end(png);
  });

const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--hide-scrollbars"] });
try {
  const probe = await browser.newPage();
  await probe.goto(origin + "/render", { waitUntil: "networkidle0" });
  const list = (await probe.evaluate("window.__templates")).filter(wanted);
  await probe.close();
  const one = async (t) => {
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    await page.goto(origin + "/render?" + new URLSearchParams({ template: t.id, orientation: "horizontal", demo: "1" }), { waitUntil: "networkidle0", timeout: 120000 });
    await page.waitForFunction("window.__ready === true", { timeout: 120000 });
    await page.evaluate(() => {
      const s = window.__info.scenes;
      const find = (re) => s.find((x) => re.test(x.id) || re.test(x.label));
      const pick = find(/\bnames?\b|couple/i) ?? find(/^title\b/i) ?? s[Math.min(1, s.length - 1)];
      return window.__seek(pick.start + pick.duration * 0.72);
    });
    await page.evaluate(() => document.fonts.ready.then(() => 0)); // the scene may have asked for a script the first frame did not
    await new Promise((r) => setTimeout(r, 400));
    const file = path.join(outDir, t.id + ".jpg");
    await toJpeg(await page.screenshot({ type: "png" }), file);
    await page.close();
    console.log(t.id, Math.round((await stat(file)).size / 1024) + " KB");
  };
  const queue = [...list];
  await Promise.all([1, 2, 3].map(async () => { while (queue.length) await one(queue.shift()); }));
} finally {
  await browser.close();
}

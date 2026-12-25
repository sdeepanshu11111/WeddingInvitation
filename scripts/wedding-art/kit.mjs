/* The drawing kit of the wedding pages. READ THIS FIRST if you draw a theme.

   What it is     Every picture on a wedding page is drawn by code in a headless Chrome: carved things are height fields lit by
                  a path tracer (kit.relief), painted things are brush strokes on a canvas (kit.paint), skies, water and lit
                  buildings are in kit.place. Nothing is downloaded or traced, so there is nothing to license. Same seeds,
                  same pictures.
   Your files     scripts/wedding-art/<theme>.mjs      the drawing          (palace.mjs is the finished example)
                  public/wedding/<theme>/              what it renders
                  components/wedding/themes/<theme>.ts what the page uses   (null until you fill it: the page shows palace)
                  Touch no other file. Something missing in the kit? Write it in your own theme file.
   Render         node scripts/wedding-art.mjs --theme=<theme> [--only=arch-dusk,fn-*] [--draft] [--png] [--out=dir]
                  --draft is quick and grainy. Look at every picture at full size before you keep it.
   A theme file   export const pictures = [[name, phone width, desktop width or 0, quality], ...]   0 = one file for both;
                    a desktop width also writes <name>-l.webp
                  export const draw = [fn, ...]   run inside the page, in order; they may keep things on window.
                    The last one returns { name: async (draft) => canvas }. A function must not use anything of the file
                    around it (it is sent to the browser as text): take what you need from window.
   In the browser window.S      Board, light, foil and noise helpers     window.ART   carved pieces to put on a Board
                  window.PAINT  the brush: petals, trees, cloth, brass   window.PLACE evening(), lamps(), scene(), MOODS
   Carved         const b = new S.Board(w, h, pixelsPerUnit, 2); ART.arcade(b, ...); b.grain(0.12);
                  return S.light(b, { ...MOODS.dusk.inside, sh: 0.5 }, draft ? 6 : 40)   (alpha, with its shadows)
   Painted scene  PLACE.scene(async (g, draft) => { PAINT.seed(1); ... })    800 x 500, graded to match the carved ones
   One hand       light from the upper left, warm; gold is GOLD of the kit; saturation a little under what feels rich;
                  shadows are brown or plum, never black. No people in scenes, no deities, no scripture.
   Weight         everything a phone loads for a page stays under 700 KB; a scene about 35 KB, an opening about 100 KB. */
import ffmpeg from "ffmpeg-static";
import puppeteer from "puppeteer";
import { spawn } from "node:child_process";
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { studio, pieces } from "./kit.relief.mjs";
import { painter } from "./kit.paint.mjs";
import { places } from "./kit.place.mjs";

/** Soft shadows live in the alpha channel, which WebP keeps without loss: fewer steps there halve a file. */
const toWebp = (png, file, w, q, step = 12) =>
  new Promise((ok, no) => {
    const p = spawn(ffmpeg, ["-y", "-loglevel", "error", "-f", "png_pipe", "-i", "-", "-vf", `scale=${w}:-1:flags=lanczos,format=rgba,lutrgb=a='min(255,round(val/${step})*${step}+if(gt(val,250),255,0))'`, "-c:v", "libwebp", "-pix_fmt", "yuva420p", "-compression_level", "6", "-quality", String(q), file]);
    p.on("error", no).on("close", (c) => (c ? no(new Error("ffmpeg " + c)) : ok()));
    p.stdin.end(png);
  });

export async function render({ pictures, draw }, { only, out, draft, png }) {
  const list = pictures.filter(([n]) => !only || only.some((p) => new RegExp("^" + p.replace(/\*/g, ".*") + "$").test(n)));
  await mkdir(out, { recursive: true });
  const browser = await puppeteer.launch({ headless: true, protocolTimeout: 600000, args: ["--no-sandbox", "--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error(e.message));
    page.on("console", (m) => !/^Canvas2D/.test(m.text()) && console.log("  " + m.text()));
    for (const fn of [studio, pieces, painter, places]) await page.evaluate("(" + fn + ")()");
    for (const [i, fn] of draw.entries()) await page.evaluate((i === draw.length - 1 ? "window.JOBS = " : "") + "(" + fn + ")()");
    for (const [name, w, wide, q, step] of list) {
      const t = Date.now();
      const url = await page.evaluate(async (n, d) => { const c = await window.JOBS[n](d); return (c.canvas ?? c).toDataURL("image/png"); }, name, !!draft);
      const buf = Buffer.from(url.split(",")[1], "base64"), said = [];
      if (png) await writeFile(path.join(out, name + ".png"), buf);
      else for (const [size, file] of [[w, name + ".webp"], ...(wide ? [[wide, name + "-l.webp"]] : [])]) { await toWebp(buf, path.join(out, file), size, q, step); said.push(Math.round((await stat(path.join(out, file))).size / 1024) + " KB"); }
      console.log(name, said.join(" + "), ((Date.now() - t) / 1000).toFixed(1) + " s");
    }
  } finally {
    await browser.close();
  }
}

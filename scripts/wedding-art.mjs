#!/usr/bin/env node
/**
 * Draws the pictures of the wedding pages: public/wedding/<theme>/*.webp.
 *
 *   node scripts/wedding-art.mjs --theme=palace [--only=arch-dusk,fn-*] [--draft] [--png] [--out=dir]
 *
 * How a theme is drawn, and what is in the kit: scripts/wedding-art/kit.mjs, at the top.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { render } from "./wedding-art/kit.mjs";

const args = process.argv.slice(2), opt = (n) => args.find((a) => a.startsWith("--" + n + "="))?.split("=")[1], has = (n) => args.includes("--" + n);
const theme = opt("theme");
if (!/^[a-z]+$/.test(theme ?? "")) { console.error("Which theme? --theme=palace (one file per theme in scripts/wedding-art/)"); process.exit(1); }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
await render(await import("./wedding-art/" + theme + ".mjs"), { only: opt("only")?.split(","), out: path.resolve(opt("out") ?? path.join(root, "public/wedding", theme)), draft: has("draft"), png: has("png") });

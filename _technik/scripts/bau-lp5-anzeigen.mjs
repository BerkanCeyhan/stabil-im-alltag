#!/usr/bin/env node
/**
 * Baut Anzeigen aus einer Vorlage in assets/ads/2026-12/ mit den lp5-Animationen:
 *   neu-lp5.html    neue Konzepte A Mechanismus, B Krimi-Abend, C Karussell (Standard)
 *   gelb-lp5.html   03-gelb in 9:16 und 1:1 und mit dem lp5-Sofa
 *
 *   node _technik/scripts/bau-lp5-anzeigen.mjs                       # alle aus neu-lp5.html
 *   VORLAGE=gelb-lp5.html node _technik/scripts/bau-lp5-anzeigen.mjs g1   # nur Namen, die so beginnen
 *
 * section.still  -> assets/ads/2026-12/<vorlage>/<name>.jpg
 * section.film   -> assets/ads/2026-12/<vorlage>/<name>.mp4 (H.264, 25 fps, stille Tonspur)
 *                   und <name>.jpg (Bild bei data-t oder 0 s, Vorschaubild für Meta)
 * Die Einzelbilder von assets/lp5/wirkung.mp4 (544 × 400) zieht ffmpeg vorher mit Lanczos auf 1224 × 900.
 *
 * Braucht Playwright und ffmpeg. PLAYWRIGHT zeigt auf index.mjs von playwright oder playwright-core
 * (Standard: ../wellenpuls-shop/node_modules/playwright), CHROME optional auf eine Chromium-Datei.
 */
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const PW = process.env.PLAYWRIGHT || resolve(ROOT, "../wellenpuls-shop/node_modules/playwright/index.mjs");
const { chromium } = await import(pathToFileURL(PW).href);
const VORLAGE = process.env.VORLAGE || "neu-lp5.html";
const AUS = resolve(ROOT, "assets/ads/2026-12", VORLAGE.replace(/\.html$/, ""));
const FPS = 25;
mkdirSync(AUS, { recursive: true });

const tmp = mkdtempSync(join(tmpdir(), "lp5-anzeigen-"));
const bilder = join(tmp, "wirkung");
mkdirSync(bilder);
execFileSync("ffmpeg", ["-v", "error", "-i", resolve(ROOT, "assets/lp5/wirkung.mp4"),
  "-vf", "scale=1224:900:flags=lanczos,unsharp=5:5:0.5", join(bilder, "%03d.png")]);
// Unscharfer Hintergrund für Konzept A, vorab berechnet (CSS-Blur auf 2600 px kostet sonst Sekunden pro Bild)
const bilderHg = join(tmp, "wirkung-hg");
mkdirSync(bilderHg);
execFileSync("ffmpeg", ["-v", "error", "-i", resolve(ROOT, "assets/lp5/wirkung.mp4"),
  "-vf", "scale=1224:900:flags=lanczos,gblur=sigma=17,eq=saturation=1.15,colorchannelmixer=rr=0.5:gg=0.5:bb=0.5", join(bilderHg, "%03d.png")]);

const only = process.argv.slice(2);
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 2000 }, deviceScaleFactor: 1 });
const url = pathToFileURL(resolve(ROOT, "assets/ads/2026-12", VORLAGE)).href + "?bilder=" + encodeURIComponent(pathToFileURL(bilder).href) + "&hg=" + encodeURIComponent(pathToFileURL(bilderHg).href);
await page.goto(url, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);

const kaputt = await page.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.getAttribute("src")));
if (kaputt.length) console.log("Bilder fehlen:", kaputt);

for (const el of await page.locator("section.ad").all()) {
  const name = await el.getAttribute("data-name");
  if (only.length && !only.some((o) => name.startsWith(o))) continue;
  const film = (await el.getAttribute("class")).includes("film");
  if (!film) {
    const t = Number((await el.getAttribute("data-t")) || 0);
    await el.evaluate((e, t) => window.zeit(e, t), t);
    await el.screenshot({ path: join(AUS, `${name}.jpg`), type: "jpeg", quality: 92 });
    console.log("ok", name + ".jpg");
    continue;
  }
  const dauer = Number(await el.getAttribute("data-dauer"));
  const n = Math.round(dauer * FPS);
  const ordner = join(tmp, name);
  mkdirSync(ordner);
  for (let i = 0; i < n; i++) {
    await el.evaluate((e, t) => window.zeit(e, t), i / FPS);
    await el.screenshot({ path: join(ordner, String(i).padStart(4, "0") + ".png") });
  }
  execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(FPS), "-i", join(ordner, "%04d.png"),
    "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000",
    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(FPS),
    "-c:a", "aac", "-b:a", "96k", "-shortest", "-movflags", "+faststart", join(AUS, `${name}.mp4`)]);
  const poster = Math.min(n - 1, Math.round(Number((await el.getAttribute("data-t")) || 0) * FPS));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", join(ordner, String(poster).padStart(4, "0") + ".png"), "-q:v", "2", join(AUS, `${name}.jpg`)]);
  console.log("ok", name + ".mp4", n, "Bilder");
}
await browser.close();
rmSync(tmp, { recursive: true, force: true });

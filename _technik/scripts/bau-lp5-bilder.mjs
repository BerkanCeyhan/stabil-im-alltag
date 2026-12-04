// Baut die Bilder für ruecken/lp5.
//
// KI-Quellen (OpenArt, Dezember 2026), liegen unter assets/lp5/roh/:
//   paket-gpt.jpg      GPT Image 2.6: Gurt (Referenz: echtes Packshot), E-Book, Checkliste, Tablet mit Videokurs
//   wirkung-gpt.gif    GPT Image 2.6 (GIF): unterer Rücken, Elektroden und tiefe Rückenmuskeln pulsieren
// Außerdem assets/lp5/sofa-hinten.jpg: Nano Banana Pro: Frau auf dem Sofa von hinten, Gurt am unteren Rücken (Startbild des Hero-Videos)
//
// Dieses Skript setzt Christians echtes Foto ins Paketbild (kein KI-Gesicht) und schreibt
//   assets/lp5/paket.jpg
// Die übrigen Dateien entstehen mit ffmpeg:
//   st-ebook.jpg   crop=820:820:1010:400, scale=240:240     (aus der PNG-Quelle 1792x1344)
//   st-video.jpg   crop=680:680:1070:10,  scale=240:240
//   wirkung.mp4    roh/wirkung-gpt.gif, loop=1:size=9, minterpolate=fps=25:mi_mode=blend, H.264 ohne Ton
//   wirkung-poster.jpg  Bild bei 0,8 s aus dem GIF
// Aufruf: node _technik/scripts/bau-lp5-bilder.mjs
import { chromium } from "/home/berk/projects/wellenpuls-shop/node_modules/playwright/index.mjs";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import os from "node:os";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const A = "file://" + ROOT + "/assets/";
const AUS = ROOT + "/assets/lp5/";

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@700&display=swap">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#888;font-family:"Atkinson Hyperlegible Next",system-ui,sans-serif;color:#14233a}
#paket{position:relative;width:1200px;height:900px;overflow:hidden;background:url("${A}lp5/roh/paket-gpt.jpg") center/cover no-repeat}
.christian{position:absolute;left:58px;top:640px;width:168px;height:168px;border-radius:50%;overflow:hidden;border:6px solid #fff;box-shadow:0 10px 26px rgba(40,30,15,.35)}
.christian img{width:100%;height:100%;object-fit:cover;object-position:50% 18%}
.etikett{position:absolute;left:206px;top:742px;background:#fff;color:#14233a;border-radius:40px;padding:9px 18px 9px 30px;font-weight:700;font-size:21px;box-shadow:0 4px 14px rgba(40,30,15,.22);white-space:nowrap}
</style></head><body>
<div id="paket">
  <div class="etikett">1:1 mit Gründer Christian</div>
  <div class="christian"><img src="${A}lp3/christian.jpg" alt=""></div>
</div>
</body></html>`;

const datei = path.join(os.tmpdir(), "bau-lp5-bilder.html");
writeFileSync(datei, html);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1300, height: 1000 } });
await p.goto("file://" + datei, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(300);
await p.locator("#paket").screenshot({ path: AUS + "paket.jpg", type: "jpeg", quality: 86 });
console.log(AUS + "paket.jpg");
await b.close();

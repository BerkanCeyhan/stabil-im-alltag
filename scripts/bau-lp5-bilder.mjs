// Baut die neuen Bilder für ruecken/lp5 aus vorhandenen Fotos (keine KI-Generierung):
//   assets/lp5/wirkung.jpg   Wirkprinzip: Rückenfoto mit Lupe auf die tiefen Rückenmuskeln
//   assets/lp5/paket.jpg     Paketbild: Gurt, Videokurs, E-Book mit Checkliste, 1:1 mit Christian
//   assets/lp5/st-ebook.jpg  Vorschaubild E-Book und Checkliste für die Paketliste
//   assets/lp5/st-video.jpg  Vorschaubild Videokurs für die Paketliste
// Aufruf: node scripts/bau-lp5-bilder.mjs
import { chromium } from "/home/berk/projects/wellenpuls-shop/node_modules/playwright/index.mjs";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import os from "node:os";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const A = "file://" + ROOT + "/assets/";
const AUS = ROOT + "/assets/lp5/";

// Gemeinsame Bausteine
const ebook = (s = 1) => `
  <div class="buch" style="transform:scale(${s})">
    <div class="buch-ruecken"></div>
    <div class="buch-front">
      <div class="buch-marke">WELLENPULS</div>
      <div class="buch-titel">Dein Guide für einen starken unteren Rücken</div>
      <div class="buch-linie"></div>
      <div class="buch-unter">E-Book mit Plan für die ersten Wochen</div>
      <svg class="buch-welle" viewBox="0 0 200 40"><path d="M0 20 Q 25 0 50 20 T 100 20 T 150 20 T 200 20" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3"/></svg>
    </div>
  </div>`;
const liste = (s = 1) => `
  <div class="liste" style="transform:rotate(6deg) scale(${s})">
    <div class="liste-kopf">Checkliste</div>
    ${[1, 1, 1, 0, 0].map((h) => `<div class="liste-zeile"><span class="box${h ? " an" : ""}"></span><span class="strich"></span></div>`).join("")}
  </div>`;
const tablet = (s = 1) => `
  <div class="tablet" style="transform:scale(${s})">
    <div class="tablet-schirm">
      <img src="${A}video/wellenpuls-anlegen-poster.jpg" alt="">
      <div class="play"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z" fill="#fff"/></svg></div>
      <div class="tablet-leiste"><b>Videokurs</b><span>3 Videos</span></div>
    </div>
  </div>`;

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#888;font-family:"Atkinson Hyperlegible Next",system-ui,sans-serif;color:#14233a}
.board{position:relative;overflow:hidden}

/* Buch */
.buch{position:absolute;width:210px;height:290px;transform-origin:center;perspective:900px}
.buch-front{position:absolute;inset:0;border-radius:4px 10px 10px 4px;background:linear-gradient(135deg,#1d3557 0%,#14233a 70%);color:#fff;padding:26px 20px 18px 26px;transform:rotateY(-18deg);transform-origin:left center;box-shadow:18px 22px 30px rgba(40,30,15,.35),inset 6px 0 10px rgba(0,0,0,.35);overflow:hidden}
.buch-ruecken{position:absolute;left:-14px;top:4px;bottom:4px;width:18px;background:linear-gradient(90deg,#0c1626,#1b2d48);border-radius:3px 0 0 3px;transform:skewY(-6deg)}
.buch-marke{font-size:11px;letter-spacing:.32em;font-weight:700;color:#8fd3b6}
.buch-titel{font-family:"Literata",Georgia,serif;font-weight:700;font-size:24px;line-height:1.18;margin-top:22px}
.buch-linie{width:44px;height:3px;background:#2fbf8a;margin:16px 0 12px}
.buch-unter{font-size:12.5px;line-height:1.35;color:#c9d6e6}
.buch-welle{position:absolute;left:0;right:0;bottom:14px;width:100%;height:40px}

/* Checkliste */
.liste{position:absolute;width:180px;height:236px;background:#fffdf8;border-radius:8px;padding:18px 16px;box-shadow:10px 16px 26px rgba(40,30,15,.25);transform-origin:center}
.liste-kopf{font-family:"Literata",Georgia,serif;font-weight:700;font-size:19px;margin-bottom:14px}
.liste-zeile{display:flex;align-items:center;gap:10px;margin-bottom:13px}
.box{width:20px;height:20px;border:2px solid #9aa7b6;border-radius:5px;flex:0 0 20px}
.box.an{background:#0b6e4f url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='%23fff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/18px no-repeat;border-color:#0b6e4f}
.strich{height:8px;border-radius:4px;background:#e1e6ec;flex:1}

/* Tablet */
.tablet{position:absolute;width:400px;height:280px;background:#1b1f24;border-radius:26px;padding:14px;box-shadow:16px 22px 34px rgba(40,30,15,.35);transform-origin:center}
.tablet-schirm{position:relative;width:100%;height:100%;border-radius:14px;overflow:hidden;background:#000}
.tablet-schirm img{width:100%;height:100%;object-fit:cover;display:block;filter:brightness(.82)}
.play{position:absolute;left:50%;top:44%;width:74px;height:74px;margin:-37px 0 0 -37px;border-radius:50%;background:#0b6e4f;border:4px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(0,0,0,.4)}
.play svg{width:30px;height:30px;margin-left:5px}
.tablet-leiste{position:absolute;left:0;right:0;bottom:0;padding:10px 14px;background:linear-gradient(transparent,rgba(10,20,35,.9));color:#fff;display:flex;justify-content:space-between;align-items:baseline;font-size:15px}
.tablet-leiste b{font-size:18px}

/* Etiketten */
.etikett{position:absolute;background:#fff;color:#14233a;border-radius:40px;padding:8px 16px;font-weight:700;font-size:18px;box-shadow:0 4px 14px rgba(40,30,15,.18);white-space:nowrap}
.etikett small{font-weight:400;color:#5f6f82;font-size:15px;margin-left:6px}

/* Paket */
#paket{width:1200px;height:900px;background:radial-gradient(ellipse at 45% 40%,#fdf9f3 0%,#f4ebdd 55%,#eadcc6 100%)}
#paket .tisch{position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(180deg,rgba(214,192,160,0) 0%,rgba(214,192,160,.35) 100%)}
#paket .kopf{position:absolute;left:0;right:0;top:34px;text-align:center}
#paket .kopf span{display:inline-block;background:#14233a;color:#fff;font-weight:700;font-size:20px;letter-spacing:.04em;padding:10px 24px;border-radius:40px}
#paket .gurt{position:absolute;left:40px;top:150px;width:700px;filter:drop-shadow(18px 26px 28px rgba(40,30,15,.35))}
#paket .christian{position:absolute;left:96px;top:600px;width:190px;height:190px;border-radius:50%;overflow:hidden;border:7px solid #fff;box-shadow:0 10px 26px rgba(40,30,15,.3)}
#paket .christian img{width:100%;height:100%;object-fit:cover;object-position:50% 18%}

/* Wirkung */
#wirkung{width:1200px;height:900px;background:linear-gradient(160deg,#f2f5f9 0%,#e6ecf3 100%)}
#wirkung .foto{position:absolute;left:40px;top:120px;width:620px;height:670px;border-radius:22px;overflow:hidden;background:url("${A}lp3/lifestyle-ruecken.jpg") -170px -330px/1000px 1000px no-repeat;box-shadow:0 14px 36px rgba(20,35,58,.18)}
#wirkung .pad{position:absolute;width:76px;height:96px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,110,80,.95) 0%,rgba(255,60,40,.7) 45%,rgba(255,60,40,0) 100%);mix-blend-mode:screen}
#wirkung .welle{position:absolute;border:3px solid rgba(255,70,50,.65);border-radius:50%;border-bottom-color:transparent;border-left-color:transparent;border-right-color:transparent}
#wirkung .spot{position:absolute;left:262px;top:396px;width:150px;height:150px;border-radius:50%;border:6px solid #fff;box-shadow:0 0 0 2px rgba(20,35,58,.25)}
#wirkung svg.kegel{position:absolute;inset:0;width:1200px;height:900px}
#wirkung .lupe{position:absolute;left:700px;top:150px;width:460px;height:460px;border-radius:50%;overflow:hidden;border:10px solid #fff;box-shadow:0 16px 40px rgba(20,35,58,.28);background:#fff url("${A}ads/2026-11/roh/anatomie.jpg") -301px -250px/1062px 793px no-repeat}
#wirkung .lupe .band{position:absolute;left:0;right:0;top:300px;height:96px;background:linear-gradient(180deg,rgba(28,32,40,.92),rgba(18,22,28,.92));box-shadow:0 -2px 0 rgba(255,255,255,.15)}
#wirkung .lupe .lpad{position:absolute;top:310px;width:56px;height:76px;border-radius:16px;background:radial-gradient(closest-side,#ff7a5c 0%,#f0442e 70%,#c92a1b 100%);box-shadow:0 0 14px 6px rgba(255,70,45,.55)}
#wirkung .lupe .lwelle{position:absolute;border:4px solid rgba(255,64,48,.75);border-radius:50%;border-bottom-color:transparent;border-left-color:transparent;border-right-color:transparent}
#wirkung .text{position:absolute;left:680px;top:636px;width:500px;text-align:center}
#wirkung .text b{display:block;font-family:"Literata",Georgia,serif;font-size:44px;line-height:1.15}
#wirkung .text span{display:block;font-size:30px;color:#3a4a5f;margin-top:10px}

/* Vorschaubilder 240x240 */
.vb{width:240px;height:240px;background:radial-gradient(ellipse at 50% 40%,#fdf9f3 0%,#efe3d0 100%)}
`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700&family=Literata:opsz,wght@7..72,700&display=swap">
<style>${CSS}</style></head><body>

<div class="board" id="paket">
  <div class="tisch"></div>
  <div class="kopf"><span>Ihr Rücken-Paket</span></div>
  <img class="gurt" src="${A}ads/2026-11/roh/gurt-frei.png" alt="">
  <div class="etikett" style="left:300px;top:560px">Wellenpuls LWS <small>mit Reiseetui</small></div>
  <div style="position:absolute;left:740px;top:120px;width:400px;height:280px">${tablet(1)}</div>
  <div class="etikett" style="left:860px;top:412px">Videokurs</div>
  <div style="position:absolute;left:972px;top:520px;width:180px;height:236px">${liste(1)}</div>
  <div style="position:absolute;left:770px;top:500px;width:210px;height:290px">${ebook(1)}</div>
  <div class="etikett" style="left:780px;top:810px">E-Book + Checkliste</div>
  <div class="christian"><img src="${A}lp3/christian.jpg" alt=""></div>
  <div class="etikett" style="left:300px;top:690px">1:1 mit Gründer Christian</div>
</div>

<div class="board" id="wirkung">
  <div class="foto">
    <div class="pad" style="left:150px;top:330px"></div>
    <div class="pad" style="left:212px;top:330px"></div>
    <div class="pad" style="left:310px;top:330px"></div>
    <div class="pad" style="left:372px;top:330px;opacity:.8"></div>
    <div class="welle" style="left:150px;top:250px;width:340px;height:200px"></div>
    <div class="welle" style="left:110px;top:200px;width:420px;height:260px;opacity:.6"></div>
    <div class="welle" style="left:70px;top:150px;width:500px;height:320px;opacity:.3"></div>
  </div>
  <div class="etikett" style="left:64px;top:726px;font-size:28px;padding:10px 22px">Elektroden im Gurt</div>
  <div class="spot"></div>
  <svg class="kegel"><line x1="337" y1="396" x2="930" y2="150" stroke="#fff" stroke-width="4"/><line x1="337" y1="546" x2="930" y2="610" stroke="#fff" stroke-width="4"/></svg>
  <div class="lupe">
    <div class="lwelle" style="left:110px;top:200px;width:240px;height:150px"></div>
    <div class="lwelle" style="left:70px;top:150px;width:320px;height:200px;opacity:.6"></div>
    <div class="lwelle" style="left:30px;top:100px;width:400px;height:250px;opacity:.35"></div>
    <div class="band"></div>
    <div class="lpad" style="left:96px"></div><div class="lpad" style="left:160px"></div>
    <div class="lpad" style="left:248px"></div><div class="lpad" style="left:312px"></div>
  </div>
  <div class="text"><b>Tiefe Rückenmuskeln</b><span>spannen sich bei jedem Impuls an</span></div>
</div>

<div class="board vb" id="st-ebook">
  <div style="position:absolute;left:96px;top:34px;width:180px;height:236px">${liste(0.62)}</div>
  <div style="position:absolute;left:4px;top:-24px;width:210px;height:290px">${ebook(0.64)}</div>
</div>

<div class="board vb" id="st-video">
  <div style="position:absolute;left:-80px;top:-20px;width:400px;height:280px">${tablet(0.56)}</div>
</div>

</body></html>`;

const datei = path.join(os.tmpdir(), "bau-lp5-bilder.html");
writeFileSync(datei, html);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1300, height: 2400 } });
await p.goto("file://" + datei, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(400);
for (const [id, name] of [["paket", "paket.jpg"], ["wirkung", "wirkung.jpg"], ["st-ebook", "st-ebook.jpg"], ["st-video", "st-video.jpg"]]) {
  await p.locator("#" + id).screenshot({ path: AUS + name, type: "jpeg", quality: 86 });
  console.log(AUS + name);
}
await b.close();

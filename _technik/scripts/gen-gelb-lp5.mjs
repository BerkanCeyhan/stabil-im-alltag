#!/usr/bin/env node
/**
 * Bildquellen für die Formate des Gewinners 03-gelb ("Schwierig zu trainieren: die tiefen Rückenmuskeln")
 * und für die lp5-Anzeigen, Dezember 2026. Modell: Nano Banana 3 (gemini-nano-banana-3).
 *
 *   wirkung-hd      lp5-Motiv (assets/lp5/wirkung-poster.jpg) in hoher Auflösung, 4:3, Gurt nach echtem Packshot
 *   render-ruecken  3D-Anatomie der Lendenwirbelsäule, tiefe Rückenmuskeln rot hervorgehoben, weißer Grund
 *   frau-ruecken    Frau um 60 von hinten auf dem Sofa, tiefe Rückenmuskeln als rote Einblendung, ohne Gerät
 *
 * Schrift setzt dieses Skript nicht; sie kommt in assets/ads/2026-12/gelb-lp5.html dazu.
 *   GEMINI_API_KEY=... node _technik/scripts/gen-gelb-lp5.mjs [name ...]
 * Den Schlüssel holt man aus dem Google Secret Manager (GEMINI_API_KEY, Projekt gsuite-agent-access).
 * Ausgabe: assets/ads/2026-12/roh/<name>-<n>.png
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = resolve(ROOT, "assets/ads/2026-12/roh");
const MODEL = process.env.MODEL || "gemini-nano-banana-3";
const KEY = (process.env.GEMINI_API_KEY || "").trim();
if (!KEY) throw new Error("GEMINI_API_KEY fehlt");

const bild = (p) => {
  const buf = readFileSync(resolve(ROOT, p));
  const mime = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" }[extname(p)];
  return { inlineData: { mimeType: mime, data: buf.toString("base64") } };
};

const JOBS = [
  {
    name: "wirkung-hd",
    aspect: "4:3",
    attach: ["assets/lp5/wirkung-poster.jpg", "assets/ads/2026-11/roh/gurt-frei.png"],
    prompt:
      "Image 1 is a low-resolution frame from our product animation. Recreate exactly this scene as a sharp, high-resolution photograph: " +
      "a woman seen from behind, sitting on a light grey sofa, beige knit sweater pulled up slightly, blue jeans, the black Wellenpuls back belt around her lower back. " +
      "Keep composition, camera angle, framing, lighting and colours of image 1. The belt must match the real product in image 2: black fabric with thin grey curved lines and the white 'Wellenpuls' logo with its V-shaped wave mark; do not invent other logos, buttons or text. " +
      "Keep the four glowing red rectangular electrode spots on the belt and the deep back muscles left and right of the spine glowing red under the skin, as in image 1. " +
      "Natural skin texture, realistic fabric, no extra text, no watermark.",
  },
  {
    name: "render-ruecken",
    aspect: "1:1",
    attach: ["assets/ads/2026-11/roh/anatomie.jpg"],
    prompt:
      "Clean medical 3D illustration of the human lower back seen from behind, like image 1 but as a high-quality photorealistic anatomical render. " +
      "Lumbar spine and sacrum in light grey bone, the deep back muscles directly beside the spine (multifidus) highlighted in saturated red, " +
      "the outer back muscles in soft beige, translucent. Pure white background, soft studio light, centred, generous white margin on all sides. " +
      "No labels, no text, no arrows, no watermark.",
  },
  {
    name: "frau-ruecken",
    aspect: "4:5",
    attach: [],
    prompt:
      "Photograph: a woman around 60 years old seen from behind, sitting upright on a light grey sofa in a bright, warm living room, short grey-blonde hair, " +
      "her beige knit sweater lifted a little so the lower back is visible. Over the skin of her lower back, a subtle anatomical overlay shows the small deep muscles " +
      "directly beside the lumbar spine glowing in red, as if seen through the skin, the spine faintly visible. Realistic, natural light, shallow depth of field, " +
      "no device, no belt, no text, no watermark. Calm and respectful, not clinical.",
  },
];

async function generate(job, seed) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
  const body = {
    contents: [{ role: "user", parts: [...job.attach.map(bild), { text: job.prompt }] }],
    generationConfig: { responseModalities: ["IMAGE"], seed, imageConfig: { aspectRatio: job.aspect, imageSize: "2K" } },
  };
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": KEY }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(data?.error?.message || data).slice(0, 300)}`);
  const out = (data?.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
  if (!out) throw new Error("kein Bild: " + JSON.stringify(data).slice(0, 300));
  return Buffer.from(out.inlineData.data, "base64");
}

mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
const n = Number(process.env.N || 2);
await Promise.all(
  JOBS.filter((j) => !only.length || only.includes(j.name)).flatMap((j) =>
    Array.from({ length: n }, async (_, i) => {
      try {
        const buf = await generate(j, 1000 + i);
        const p = resolve(OUT, `${j.name}-${i + 1}.png`);
        writeFileSync(p, buf);
        console.log("ok", p);
      } catch (e) {
        console.log("FEHLER", j.name, i + 1, e.message);
      }
    })
  )
);

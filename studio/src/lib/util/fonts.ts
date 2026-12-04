/**
 * Brand fonts (SIL Open Font License): Nunito 800/900, Archivo Black.
 * Loaded from public/fonts with delayRender so no frame renders with a fallback font.
 */
import { continueRender, delayRender, staticFile } from "remotion";

let started = false;
export function loadBrandFonts() {
  if (started || typeof document === "undefined") return;
  started = true;
  const faces = [
    new FontFace("Nunito", `url(${staticFile("fonts/Nunito-Black.woff2")}) format("woff2")`, { weight: "900" }),
    new FontFace("Nunito", `url(${staticFile("fonts/Nunito-ExtraBold.woff2")}) format("woff2")`, { weight: "800" }),
    new FontFace("Archivo Black", `url(${staticFile("fonts/ArchivoBlack.woff2")}) format("woff2")`, { weight: "400" }),
  ];
  const handle = delayRender("Loading brand fonts");
  Promise.all(faces.map((f) => f.load()))
    .then((loaded) => { loaded.forEach((f) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(f)); continueRender(handle); })
    .catch((err) => { console.error("Font load failed", err); continueRender(handle); });
}

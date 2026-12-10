// The brand fonts are bundled with the app (no Google Fonts), so the preview,
// PDF and PNG always use exactly these faces.
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/montserrat/800-italic.css';
import '@fontsource/montserrat/900-italic.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/jetbrains-mono/800.css';
import '@fontsource/caveat/600.css';
import '@fontsource/caveat/700.css';
import '@fontsource/shrikhand/400.css';
// Heading and handwriting fonts a business can pick (brand.js).
import '@fontsource/fraunces/600.css';
import '@fontsource/fraunces/800.css';
import '@fontsource/fraunces/900.css';
import '@fontsource/fraunces/800-italic.css';
import '@fontsource/fraunces/900-italic.css';
import '@fontsource/archivo/600.css';
import '@fontsource/archivo/800.css';
import '@fontsource/archivo/900.css';
import '@fontsource/archivo/800-italic.css';
import '@fontsource/archivo/900-italic.css';
import '@fontsource/space-grotesk/600.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/kalam/700.css';
// The typewriter face of the riso design (designs.js).
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';

// Faces every document uses whatever its brand; brand.js adds the brand's own.
export const FONT_FACES = [
  '400 16px "JetBrains Mono"', '700 16px "JetBrains Mono"', '800 16px "JetBrains Mono"',
  '400 16px Inter', '600 16px Inter', '700 16px Inter', '400 16px "Courier Prime"', '700 16px "Courier Prime"',
  // The printed parts of the ledger design (designs.js).
  '600 16px Fraunces', '800 16px Fraunces', 'italic 800 16px Fraunces',
];

const loads = new Map();
export let fontsOk = false;

/** Loads the given font faces (plus the base ones); resolves true only if all of them really loaded. */
export function ensureFonts(extra = [], timeoutMs = 8000) {
  const faces = [...new Set([...FONT_FACES, ...extra])];
  const key = faces.join('|');
  if (loads.has(key)) return loads.get(key);
  const p = (async () => {
    if (!document.fonts || !document.fonts.load) { fontsOk = true; return true; }
    const timeout = new Promise((res) => setTimeout(() => res('timeout'), timeoutMs));
    const all = Promise.all(faces.map((f) => document.fonts.load(f, 'Aa₦0').catch(() => [])));
    const result = await Promise.race([all, timeout]);
    fontsOk = Array.isArray(result) && result.every((ff) => ff.length > 0 && ff.every((x) => x.status === 'loaded'));
    if (!fontsOk) loads.delete(key); // allow a retry
    return fontsOk;
  })();
  loads.set(key, p);
  return p;
}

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
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';

export const FONT_FACES = [
  '700 30px Caveat',
  '400 16px "JetBrains Mono"', '700 16px "JetBrains Mono"', '800 16px "JetBrains Mono"',
  '600 16px Montserrat', '800 16px Montserrat', '900 16px Montserrat', 'italic 800 16px Montserrat', 'italic 900 16px Montserrat',
  '400 40px Shrikhand',
];

let pending = null;
export let fontsOk = false;

/** Loads every brand font face; resolves true only if all of them really loaded. */
export function ensureFonts(timeoutMs = 8000) {
  if (pending) return pending;
  pending = (async () => {
    if (!document.fonts || !document.fonts.load) { fontsOk = true; return true; }
    const timeout = new Promise((res) => setTimeout(() => res('timeout'), timeoutMs));
    const loads = Promise.all(FONT_FACES.map((f) => document.fonts.load(f, 'Aa₦0').catch(() => [])));
    const result = await Promise.race([loads, timeout]);
    fontsOk = Array.isArray(result) && result.every((faces) => faces.length > 0 && faces.every((ff) => ff.status === 'loaded'));
    if (!fontsOk) pending = null; // allow a retry
    return fontsOk;
  })();
  return pending;
}

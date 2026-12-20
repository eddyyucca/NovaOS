import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Font dimuat dari public/fonts (variable font, subset Latin) agar render tidak butuh internet.
// Sumber: Google Fonts (Space Grotesk, Inter, JetBrains Mono), lisensi SIL OFL.
const face = (family: string, file: string, weights: string[]) =>
  weights.forEach((weight) => {
    loadFont({
      family,
      url: staticFile(`fonts/${file}-${weight}.woff2`),
      weight,
      format: "woff2",
    }).catch((err) => {
      throw err;
    });
  });

face("Space Grotesk", "SpaceGrotesk", ["500", "700"]);
face("Inter", "Inter", ["400", "500", "600"]);
face("JetBrains Mono", "JetBrainsMono", ["400", "600"]);

export const heading = '"Space Grotesk", system-ui, sans-serif';
export const body = '"Inter", system-ui, sans-serif';
export const mono = '"JetBrains Mono", ui-monospace, monospace';

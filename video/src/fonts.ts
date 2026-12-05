import { loadFont as loadDisplay } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";

// Families from src/styles/global.css: --font-display and --font-sans.
const display = loadDisplay("normal", {
  weights: ["700", "800"],
  subsets: ["latin", "latin-ext"],
});

const sans = loadSans("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin", "latin-ext"],
});

export const fontDisplay = display.fontFamily;
export const fontSans = sans.fontFamily;

import tokens from "../tokens.json" with { type: "json" };
import type { Recipe } from "./schema";
import { bannedHits, titleCaseWords, type Rulebook } from "./rulebook";

export { tokens };

const colorByName = new Map(
  Object.entries(tokens.colors).map(([name, value]) => [name, value.hex.toLowerCase()]),
);

const forbidden = new Set(
  Object.values(tokens.forbiddenHex).map((hex) => hex.toLowerCase()),
);

const pairings = new Map(
  tokens.pairings.map((pairing) => [`${pairing.fg}|${pairing.bg}`, pairing]),
);

/** Each machine checklist line must be claimed by a check. A new line fails closed. */
export const machineClaims: readonly { readonly id: string; readonly includes: string }[] = [
  { id: "cta", includes: "There is no signup, download" },
  { id: "hex-token", includes: "Every hex used is a named token" },
  { id: "forbidden-hex", includes: "No `#FFFFFF`" },
  { id: "pnl", includes: "No red/green PnL" },
  { id: "mouth", includes: "Mouth orange is not used" },
  { id: "pairing", includes: "Every text pairing" },
  { id: "button-labels", includes: "Coral buttons use ink labels" },
  { id: "secondary", includes: "Secondary text is hair brown" },
  { id: "families", includes: "only families in use" },
  { id: "headline", includes: "Headlines are weight 400" },
  { id: "font-floor", includes: "No type smaller than 13px" },
  { id: "banned-words", includes: "No banned words" },
  { id: "radius", includes: "Story cards are radius 32px" },
  { id: "springs", includes: "Springs are only on Avi" },
  { id: "reduced-motion", includes: "prefers-reduced-motion" },
  { id: "states", includes: "Hover, focus-visible, active" },
];

export type Failure = { readonly rule: string; readonly detail: string };

export function unmappedMachineLines(lines: readonly string[]): string[] {
  return lines.filter((line) => !machineClaims.some((claim) => line.includes(claim.includes)));
}

const cta =
  /\b(get started|sign up|signup|download|book a demo|learn more|app store|play store|qr code)\b/i;

export function checkRecipe(recipe: Recipe, rulebook: Rulebook): Failure[] {
  const failures: Failure[] = [];
  const copy = [recipe.headline, recipe.body, recipe.chip?.label, recipe.chip?.value, recipe.control?.label]
    .filter((part): part is string => Boolean(part))
    .join("\n");
  const serialized = JSON.stringify(recipe).toLowerCase();

  if (cta.test(copy)) {
    failures.push({ rule: "cta", detail: "Copy invites a signup, download, or store visit." });
  }
  for (const hex of serialized.match(/#[0-9a-f]{6}/g) ?? []) {
    const known = [...colorByName.values()].includes(hex);
    if (!known) failures.push({ rule: "hex-token", detail: `${hex} is not a token.` });
    if (forbidden.has(hex)) failures.push({ rule: "forbidden-hex", detail: hex });
  }
  if (/\b(red|green|lime|neon|purple|indigo|violet)\b/i.test(copy)) {
    failures.push({ rule: "pnl", detail: "Copy uses an alarm or off-palette color word." });
  }
  if (serialized.includes(tokens.colors.mouth.hex.toLowerCase()) || serialized.includes('"mouth"')) {
    failures.push({ rule: "mouth", detail: "Mouth orange is character art only." });
  }
  const textPair = pairings.get(`${recipe.text}|${recipe.field}`);
  if (!textPair || textPair.allowed !== "allowed") {
    failures.push({
      rule: "pairing",
      detail: `${recipe.text} on ${recipe.field} is not allowed at body size.`,
    });
  }
  const secondaryPair = pairings.get(`${recipe.secondary}|${recipe.field}`);
  if (!secondaryPair || secondaryPair.allowed !== "allowed") {
    failures.push({
      rule: "pairing",
      detail: `${recipe.secondary} on ${recipe.field} is not allowed at body size.`,
    });
  }
  if (recipe.control?.fill === "coral" && recipe.control.labelColor !== "ink") {
    failures.push({ rule: "button-labels", detail: "Coral controls use ink labels." });
  }
  if (recipe.control?.fill === "teal" && recipe.control.labelColor !== "paper") {
    failures.push({ rule: "button-labels", detail: "Teal controls use paper labels." });
  }
  if (recipe.secondary !== "hair") {
    failures.push({ rule: "secondary", detail: "Secondary text is hair brown." });
  }
  if (recipe.fontDisplay !== "Bricolage Grotesque" || recipe.fontData !== "Azeret Mono") {
    failures.push({ rule: "families", detail: "Only Bricolage Grotesque and Azeret Mono are allowed." });
  }
  if (recipe.headlineWeight !== 400) {
    failures.push({ rule: "headline", detail: "Headlines stay at weight 400." });
  }
  const titled = titleCaseWords(recipe.headline);
  if (titled.length >= 3) {
    failures.push({ rule: "headline", detail: `Headline looks like Title Case: ${titled.join(", ")}` });
  }
  if (recipe.minFontPx < tokens.type.scalePx.rules.minFontPx) {
    failures.push({ rule: "font-floor", detail: `minFontPx ${recipe.minFontPx} is below the floor.` });
  }
  const hits = bannedHits(copy, rulebook.bannedPhrases);
  if (hits.length > 0) {
    failures.push({ rule: "banned-words", detail: hits.slice(0, 5).join(", ") });
  }
  const emDashes = (copy.match(/—/g) ?? []).length;
  if (emDashes >= 2) {
    failures.push({ rule: "banned-words", detail: "Em dash used more than once." });
  }
  const story = recipe.slot.startsWith("beat-");
  if (story && recipe.radius !== "xl") {
    failures.push({ rule: "radius", detail: "Story cards use the 32px radius." });
  }
  if (!story && recipe.radius === "xl") {
    failures.push({ rule: "radius", detail: "32px radius is only for story cards." });
  }
  const spring = recipe.motion.startsWith("spring");
  if (spring && recipe.motionTarget !== "avi") {
    failures.push({ rule: "springs", detail: "Springs are only on Avi." });
  }
  if (!spring && recipe.motionTarget === "ui" && recipe.motion.startsWith("spring")) {
    failures.push({ rule: "springs", detail: "UI motion is not a spring." });
  }
  if (recipe.motion === "ease-hero" && recipe.slot !== "hero") {
    failures.push({ rule: "springs", detail: "ease-hero is the one page-load moment." });
  }
  if (recipe.inkInset && recipe.slot !== "beat-trade") {
    failures.push({ rule: "hex-token", detail: "The ink inset belongs on the Trade beat." });
  }
  const bannedIcons = ["sparkle", "wand", "bot", "brain", "cpu", "rocket", "zap", "shield"];
  for (const icon of recipe.icons) {
    if (bannedIcons.includes(icon.toLowerCase())) {
      failures.push({ rule: "pnl", detail: `Icon "${icon}" is banned.` });
    }
  }
  return failures;
}

export function auditShell(css: string): Failure[] {
  const failures: Failure[] = [];
  if (!css.includes("prefers-reduced-motion")) {
    failures.push({ rule: "reduced-motion", detail: "CSS does not handle prefers-reduced-motion." });
  }
  if (!css.includes(":focus-visible")) {
    failures.push({ rule: "states", detail: "CSS has no focus-visible ring." });
  }
  if (!css.includes("--avi-touch-min")) {
    failures.push({ rule: "states", detail: "Touch target token is not used." });
  }
  if (/transition\s*:\s*all/.test(css) || css.includes("scale(1.05)")) {
    failures.push({ rule: "states", detail: "CSS uses transition-all or scale-105 hover." });
  }
  return failures;
}

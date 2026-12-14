import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const css = readFileSync(join(root, "src/app/galaxy-background.css"), "utf8");
const shell = readFileSync(join(root, "src/components/SiteShell.tsx"), "utf8");
const galaxy = readFileSync(join(root, "src/components/GalaxyBackdrop.tsx"), "utf8");
const readability = readFileSync(join(root, "src/app/readability.css"), "utf8");

assert.match(css, /\.public-site\s*\{[^}]*isolation:\s*isolate/s);
assert.match(css, /\.public-site\s*>\s*\.home-galaxy-backdrop\s*\{[^}]*position:\s*fixed/s);
assert.match(css, /\.home-galaxy-webgl-canvas/);
assert.match(css, /\.home-galaxy-meteors/);
assert.match(css, /\.home-galaxy-readability-veil/,
  "Galaxy must include a dedicated layer to protect foreground readability.");
assert.match(css, /html\[data-theme="light"\].*home-galaxy-readability-veil/s,
  "Light appearance must use a dedicated galaxy readability treatment.");
assert.match(readability, /html\[data-theme="light"\][\s\S]*?hero-copy::before[\s\S]*?rgba\(249, 249, 243, \.93\) 100%/,
  "Light-theme hero backing must stay opaque enough at its far edge; do not fade behind text.");
assert.doesNotMatch(readability, /rgba\(249, 249, 243, \.46\)/,
  "A very transparent hero backing can let galaxy detail compete with small text.");
assert.match(css, /background:\s*[\s\S]*linear-gradient/s,
  "A structured veil should soften the animated background without covering content.");
assert.match(css, /html\[data-theme="light"\]\s+\.public-site\s*>\s*\.home-galaxy-backdrop\s+\.home-galaxy-webgl-canvas\s*\{[^}]*filter:\s*saturate\(/s,
  "Galaxy particles should be adapted for light appearance.");
assert.match(css, /data-galaxy-status="webgl-unavailable"/);
assert.match(css, /data-galaxy-status="webgl-lost"/);
assert.match(css, /html\[data-theme="light"\].*home-galaxy-backdrop/s);
assert.match(css, /@media\s*\(max-width:\s*700px\)/);
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
assert.doesNotMatch(css, /apod\.nasa\.gov|home-galaxy-photo-image/,
  "The background should not depend on an external galaxy photograph.");
assert.match(shell, /galaxyReady\s*\?\s*<GalaxyBackdrop\s*\/>/);
assert.match(shell, /home-galaxy-backdrop galaxy-loading/);
assert.match(galaxy, /webgl-unavailable/);
assert.match(galaxy, /webgl-lost/);
assert.match(galaxy, /prefers-reduced-motion:\s*reduce/);
assert.match(galaxy, /requestAnimationFrame/);
assert.match(galaxy, /renderer\.dispose\(\)/);

const lightTheme = readFileSync(join(root, "src/app/globals.css"), "utf8");
const lightThemeBlock = lightTheme.match(/html\[data-theme="light"\]\s*\{([^}]+)\}/);
assert.ok(lightThemeBlock, "Missing explicit light-theme token block.");
function cssHex(variable) {
  const match = lightThemeBlock[1].match(new RegExp(variable + ":\\s*(#[0-9a-fA-F]{6})"));
  assert.ok(match, "Missing light-theme token: " + variable);
  return match[1];
}
function luminance(hex) {
  const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
function contrastRatio(left, right) {
  const values = [luminance(left), luminance(right)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
const lightSurface = cssHex("--surface");
for (const token of ["--body-text", "--muted", "--accent", "--accent-soft", "--skills-accent"]) {
  const foreground = cssHex(token);
  assert.ok(contrastRatio(foreground, lightSurface) >= 4.5,
    "Light-theme " + token + " does not meet 4.5:1 against " + lightSurface + ".");
}
console.log("PASS minimum 4.5:1 contrast for primary, muted, and accent text against the light surface");

console.log("PASS single fixed galaxy layer stays behind public content");
console.log("PASS loading and WebGL failure fallbacks are present");
console.log("PASS light-theme, mobile, and reduced-motion styles are present");
console.log("PASS procedural galaxy does not depend on remote image hosting");

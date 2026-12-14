import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const clientRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (path) => readFileSync(join(clientRoot, path), "utf8");
const check = (condition, message) => assert.ok(condition, message);

// Contact page: preserve validation, explicit consent, reliable fallback, and
// honest delivery states. The API is hosted separately and proxied by Next.
const contact = read("src/components/ContactForm.tsx");
assert.match(contact, /contactSchema\s*=\s*z\.object/);
assert.match(contact, /consent:\s*z\.boolean\(\)\.refine\(Boolean/);
assert.match(contact, /fetch\("\/api\/contact"/);
assert.match(contact, /makeEmailFallback\(parsed\.data\)/);
assert.match(contact, /Message sent\. Thank you/);
assert.match(contact, /has not been confirmed as sent/);
assert.match(contact, /form-fallback-link/);
assert.match(contact, /requestSubmit\(\)/);
assert.match(contact, /aria-live="polite"/);
assert.match(read("next.config.ts"), /rewrites|destination|API_URL|api\/contact/i,
  "Next config should define the API proxy/rewrite for contact submissions.");

// Résumé: verify the generated PDF route and browser-print/download controls.
assert.ok(existsSync(join(clientRoot, "src/app/resume.pdf/route.ts")), "Missing generated résumé PDF route.");
const pdfRoute = read("src/app/resume.pdf/route.ts");
assert.match(pdfRoute, /application\/pdf|Content-Type.*pdf/i);
assert.match(pdfRoute, /Content-Disposition|attachment/i);
assert.match(read("src/app/resume/ResumeToolbar.tsx"), /href="\/resume\.pdf"/);
assert.match(read("src/app/resume/ResumeToolbar.tsx"), /window\.print\(\)/);
assert.ok(existsSync(join(clientRoot, "scripts/verify-resume.mjs")), "Missing production résumé verifier.");

// Anthem: catch missing media assets and keep retry independent from the
// regular play/pause toggle so a retry cannot accidentally pause playback.
const player = read("src/components/PortfolioMusicPlayer.tsx");
assert.match(player, /West's professional Anthem/);
const track = player.match(/const TRACK_SOURCE\s*=\s*"([^"]+)"/)?.[1];
assert.ok(track?.startsWith("/"), "Anthem source must be a local public asset.");
assert.ok(existsSync(join(clientRoot, "public", track.slice(1))), `Missing anthem media asset: ${track}`);
const retry = player.match(/const retry\s*=\s*async\s*\(\)\s*=>\s*\{([\s\S]*?)\n  \};/);
assert.ok(retry, "Anthem retry handler must be async and explicit.");
assert.match(retry[1], /audio\.load\(\)/);
assert.match(retry[1], /await audio\.play\(\)/);
assert.doesNotMatch(retry[1], /togglePlayback\(/, "Retry must not race with play/pause state.");

console.log("PASS contact form validation/consent/fallback/delivery states");
console.log("PASS résumé PDF route and print/download controls");
console.log("PASS anthem asset exists and retry starts playback directly");

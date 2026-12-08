// Usage: node scripts/set-service-account.mjs <path-to-key.json>
// Rewrites FIREBASE_SERVICE_ACCOUNT (single-quoted, one line) and generates a fresh JWT_SECRET.
import crypto from "node:crypto";
import fs from "node:fs";

const [file] = process.argv.slice(2);
if (!file) {
  console.error("Usage: node scripts/set-service-account.mjs <path-to-key.json>");
  process.exit(1);
}

const sa = JSON.parse(fs.readFileSync(file, "utf8"));
const kept = fs.existsSync(".env.local")
  ? fs
      .readFileSync(".env.local", "utf8")
      .split(/\r?\n/)
      .filter((l) => !/^\s*(export\s+)?(FIREBASE_SERVICE_ACCOUNT|JWT_SECRET)\s*=/i.test(l.replace(/^\uFEFF/, "")))  : [];

const text =
  kept.join("\n").trim() +
  `\nFIREBASE_SERVICE_ACCOUNT='${JSON.stringify(sa)}'\n` +
  `JWT_SECRET=${crypto.randomBytes(48).toString("base64")}\n`;

fs.writeFileSync(".env.local", text);
console.log("done. key id starts with", sa.private_key_id.slice(0, 8));
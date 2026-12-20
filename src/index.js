import fs from "node:fs";
import { red, green, yellow, bold, dim } from "./lib/colors.js";

function parseEnv(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const idx = t.indexOf("=");
    if (idx === -1) continue;
    const key = t.slice(0, idx).trim();
    const val = t.slice(idx + 1).trim();
    out[key] = val;
  }
  return out;
}

function main(argv) {
  const args = argv.filter((a) => !a.startsWith("--"));
  const opts = { showValues: argv.includes("--values") };
  if (argv.includes("-h") || argv.includes("--help") || args.length < 2) {
    console.log("Usage: envdiff <fileA> <fileB> [--values]");
    console.log("Compare two .env files. Shows missing, extra, and differing keys.");
    process.exit(args.length < 2 ? 1 : 0);
  }
  const [a, b] = args;
  if (!fs.existsSync(a) || !fs.existsSync(b)) {
    console.error(red("One of the files does not exist."));
    process.exit(1);
  }
  const A = parseEnv(fs.readFileSync(a, "utf8"));
  const B = parseEnv(fs.readFileSync(b, "utf8"));
  const keys = [...new Set([...Object.keys(A), ...Object.keys(B)])].sort();
  let diff = 0;
  console.log(bold("envdiff"));
  console.log(dim(`${a}  vs  ${b}`));
  console.log("");
  for (const k of keys) {
    const inA = Object.prototype.hasOwnProperty.call(A, k);
    const inB = Object.prototype.hasOwnProperty.call(B, k);
    if (inA && !inB) { console.log(red(`- ${k} (only in ${a})`)); diff++; }
    else if (!inA && inB) { console.log(green(`+ ${k} (only in ${b})`)); diff++; }
    else if (A[k] !== B[k]) {
      console.log(yellow(`~ ${k} (different)`));
      if (opts.showValues) { console.log(dim(`    ${a}: ${A[k]}`)); console.log(dim(`    ${b}: ${B[k]}`)); }
      diff++;
    }
  }
  console.log("");
  if (diff === 0) console.log(green("✔ Files match."));
  else console.log(dim(`${diff} difference(s).`));
  return { diff, keys };
}

export { main, parseEnv };
export default main;
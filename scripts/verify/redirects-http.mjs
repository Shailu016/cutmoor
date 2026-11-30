#!/usr/bin/env node
/** Verify that the running preview/dev server applies the same legacy 301 map as the static host. */
const base = (process.argv[2] || "http://localhost:4173").replace(/\/$/, "");
const expected = [
  ["/tools/webp-to-jpg", "/tools/convert-image/?from=webp&to=jpg"],
  ["/tools/webp-to-jpg/", "/tools/convert-image/?from=webp&to=jpg"],
  ["/tools/png-to-jpg", "/tools/convert-image/?from=png&to=jpg"],
  ["/tools/png-to-jpg/", "/tools/convert-image/?from=png&to=jpg"],
  ["/tools/jpg-to-png", "/tools/convert-image/?from=jpg&to=png"],
  ["/tools/jpg-to-png/", "/tools/convert-image/?from=jpg&to=png"],
  ["/tools/svg-to-png", "/tools/convert-image/?from=svg&to=png"],
  ["/tools/svg-to-png/", "/tools/convert-image/?from=svg&to=png"],
  ["/tools/avif-to-jpg", "/tools/convert-image/?from=avif&to=jpg"],
  ["/tools/avif-to-jpg/", "/tools/convert-image/?from=avif&to=jpg"],
  ["/guides/webp-to-jpg-or-png", "/guides/png-vs-jpg-vs-webp/"],
  ["/guides/webp-to-jpg-or-png/", "/guides/png-vs-jpg-vs-webp/"],
];
const failures = [];
for (const method of ["GET", "HEAD"]) {
  for (const [source, target] of expected) {
    const response = await fetch(`${base}${source}`, { method, redirect: "manual" });
    const location = response.headers.get("location");
    if (response.status !== 301 || location !== target) failures.push(`${method} ${source}: ${response.status} ${location ?? "no Location"} (expected 301 ${target})`);
  }
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`HTTP redirect verification passed: ${expected.length * 2} GET/HEAD checks.`);

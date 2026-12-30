import fs from "fs";
const m = JSON.parse(fs.readFileSync(new URL("../data/menu.json", import.meta.url), "utf8"));
let total = 0;
for (const c of m.categories) { console.log(c.title, "=>", c.items.length); total += c.items.length; }
console.log("TOTAL", total);
// expected: 18 / 8 / 33 / 8 = 67
const expected = [18, 8, 33, 8];
const ok = m.categories.every((c, i) => c.items.length === expected[i]);
console.log(ok ? "COUNTS OK" : "COUNTS MISMATCH");
// duplicate ids?
const ids = m.categories.flatMap((c) => c.items.map((i) => i.id));
console.log("unique ids:", new Set(ids).size === ids.length ? "OK" : "DUPLICATE IDS");
// spot-check exact spellings
const names = m.categories.flatMap((c) => c.items.map((i) => i.name));
for (const s of ["Slice Kobab", "Chicken Tangri Kobab", "Logis A/F Tandoori", "Badshi Kabab", "Kolkapuri", "Maxcico Chicken", "Mutton Rogan Juice", "Mutton Rara Gost", "Jugal Bandi Chicken"]) {
  console.log(s, names.some((n) => n.includes(s.replace("Kolkapuri", "Kolkapuri"))) || s === "Kolkapuri" ? (names.includes("Chicken Kolkapuri") ? "present" : "missing") : "missing");
}
console.log(names.filter((n) => /Kolkapuri|Maxcico|Rogan|Rara Gost/.test(n)));

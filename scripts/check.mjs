// Vérifie la structure de phrases.json : champs obligatoires, ids uniques et bien formés.
import { readFileSync } from "node:fs";

const file = new URL("../phrases.json", import.meta.url);
const db = JSON.parse(readFileSync(file, "utf8"));
const errors = [];
const ids = new Set();
const seances = new Set();

function need(obj, keys, where) {
  for (const k of keys) if (obj[k] === undefined || obj[k] === "") errors.push(`${where} : champ « ${k} » manquant`);
}
function unique(id, where) {
  if (ids.has(id)) errors.push(`${where} : id « ${id} » en double`);
  ids.add(id);
}

const ranges = { p1: [1, 13], p2: [14, 26], p3: [27, 39], p4: [40, 52] };

for (const p of db.phases ?? []) {
  need(p, ["id", "number", "title", "weeks"], `phase ${p.id}`);
  unique(p.id, `phase ${p.id}`);
  for (const w of p.weeks ?? []) {
    const wWhere = `semaine ${w.id}`;
    need(w, ["id", "number", "title", "lessons"], wWhere);
    unique(w.id, wWhere);
    const expected = `${p.id}-s${String(w.number).padStart(2, "0")}`;
    if (w.id !== expected) errors.push(`${wWhere} : l'id devrait être « ${expected} »`);
    const [lo, hi] = ranges[p.id] ?? [1, 52];
    if (w.number < lo || w.number > hi) errors.push(`${wWhere} : la semaine ${w.number} n'appartient pas à ${p.id} (${lo}-${hi})`);
    for (const l of w.lessons ?? []) {
      const lWhere = `séance ${l.id}`;
      need(l, ["id", "seance", "title", "phrases"], lWhere);
      unique(l.id, lWhere);
      if (l.id !== `${w.id}-l${l.seance}`) errors.push(`${lWhere} : l'id devrait être « ${w.id}-l${l.seance} »`);
      if (seances.has(l.seance)) errors.push(`${lWhere} : numéro de séance ${l.seance} en double`);
      seances.add(l.seance);
      for (const x of l.phrases ?? []) {
        need(x, ["id", "en", "fr", "key"], `phrase ${x.id}`);
        unique(x.id, `phrase ${x.id}`);
        if (!x.id?.startsWith(`${l.id}-`)) errors.push(`phrase ${x.id} : l'id doit commencer par « ${l.id}- »`);
        if (x.alternatives !== undefined && !(Array.isArray(x.alternatives) && x.alternatives.every((a) => typeof a === "string" && a.trim())))
          errors.push(`phrase ${x.id} : « alternatives » doit être une liste de phrases`);
      }
    }
  }
}

if (errors.length) {
  console.error(`phrases.json : ${errors.length} erreur(s)\n- ` + errors.join("\n- "));
  process.exit(1);
}
const total = [...ids].filter((id) => /-\d{2}$/.test(id)).length;
console.log(`phrases.json valide : ${seances.size} séance(s), ${total} phrase(s).`);

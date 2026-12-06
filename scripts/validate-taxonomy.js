const fs = require("node:fs");
const vm = require("node:vm");
const taxonomy = require("../data/taxonomy.json");
const { seasonalTiming } = require("../seasonal.js");
const context = vm.createContext({});
const sources = [
  ["activities", "ACTIVITIES"], ["parks-outdoor-activities", "PARKS_OUTDOOR_ACTIVITIES"],
  ["indoor-evening-activities", "INDOOR_EVENING_ACTIVITIES"], ["seasonal-activities", "SEASONAL_ACTIVITIES"]
];
const activities = sources.flatMap(([file, name]) => {
  vm.runInContext(fs.readFileSync(`${__dirname}/../data/${file}.js`, "utf8"), context);
  return vm.runInContext(name, context);
});
const categories = new Set(["outdoors", "indoors", "water"]);
const tags = new Set(["kidFriendly", "dogFriendly", "food", "liveMusic", "comedy", "hiking", "playground"]);
const ids = new Set();
for (const activity of activities) {
  const { id, seasonal } = activity;
  if (ids.has(id)) throw new Error(`Duplicate activity ${id}.`);
  ids.add(id);
  const entry = taxonomy.activities[id];
  if (!entry || !categories.has(entry.category)) throw new Error(`Invalid taxonomy for ${id}.`);
  if (!Array.isArray(entry.tags) || new Set(entry.tags).size !== entry.tags.length) throw new Error(`Invalid tags for ${id}.`);
  for (const tag of entry.tags) if (!tags.has(tag)) throw new Error(`Unknown tag ${tag} for ${id}.`);
  if (seasonal) {
    if (!["halloween", "christmas", "july-fourth", "other"].includes(seasonal.holiday)) throw new Error(`Invalid holiday for ${id}.`);
    for (const value of [seasonal.start, seasonal.end]) {
      const date = new Date(`2025-${value}T00:00:00Z`);
      if (!/^\d{2}-\d{2}$/.test(value) || !Number.isFinite(+date) || date.toISOString().slice(5, 10) !== value) throw new Error(`Invalid season for ${id}.`);
    }
    if (!seasonal.label || !activity.sourceUrl || !activity.checkedAt || !Number.isFinite(seasonalTiming(seasonal, "2026-10-28").daysUntil)) throw new Error(`Incomplete season for ${id}.`);
  }
}
for (const id of Object.keys(taxonomy.activities)) if (!ids.has(id)) throw new Error(`Unknown taxonomy ID ${id}.`);
console.log(`Taxonomy validation passed for ${ids.size} activities.`);

// Pure date helpers shared by the browser and date-boundary tests.
function austinDate(now) {
  var parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(now || new Date());
  function part(type) { return parts.find(function(item) { return item.type === type; }).value; }
  return part("year") + "-" + part("month") + "-" + part("day");
}

function seasonalTiming(seasonal, today) {
  var year = Number(today.slice(0, 4));
  var day = Date.parse(today + "T00:00:00Z");
  var windows = [year - 1, year, year + 1].map(function(startYear) {
    var endYear = startYear + (seasonal.end < seasonal.start ? 1 : 0);
    return {
      start: Date.parse(startYear + "-" + seasonal.start + "T00:00:00Z"),
      end: Date.parse(endYear + "-" + seasonal.end + "T00:00:00Z")
    };
  });
  var next = windows.find(function(window) { return window.end >= day; });
  return { inSeason: next.start <= day, daysUntil: Math.max(0, (next.start - day) / 86400000), start: next.start };
}

if (typeof module !== "undefined") module.exports = { austinDate: austinDate, seasonalTiming: seasonalTiming };

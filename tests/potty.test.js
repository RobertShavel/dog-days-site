const test = require("node:test");
const assert = require("node:assert/strict");
const potty = require("../assets/potty.js");

test("never waits longer than the limits, at any age", () => {
  for (let weeks = 8; weeks <= 52; weeks++) {
    const trips = potty.schedule(weeks).filter((x) => /outside/i.test(x.what));
    assert.equal(trips[0].at, 420);
    const bedtime = trips.find((x) => /then bed/.test(x.what)).at;
    assert.equal(bedtime, 1320);
    const all = [...trips.map((x) => x.at), 420 + 1440];
    for (let i = 1; i < all.length; i++) {
      const limit = all[i - 1] >= bedtime ? potty.hoursAsleep(weeks) : potty.hoursAwake(weeks);
      // Times are rounded to five minutes.
      assert.ok(all[i] - all[i - 1] <= limit * 60 + 5, `${weeks} weeks: ${all[i - 1]} to ${all[i]}`);
    }
  }
});

test("follows the published guide by age", () => {
  assert.equal(potty.hoursAwake(8), 1);
  assert.equal(potty.hoursAwake(14), 3);
  assert.equal(potty.hoursAsleep(14), 4);
  assert.equal(potty.hoursAsleep(52), 8);
});

test("puppies get the usual number of meals for their age, always between waking and bed", () => {
  for (const [weeks, count] of [[8, 4], [10, 4], [12, 3], [24, 3], [27, 2], [52, 2]]) {
    const times = potty.schedule(weeks).filter((x) => /^(Breakfast|Lunch|Afternoon meal|Dinner)$/.test(x.what)).map((x) => x.at);
    assert.equal(times.length, count, `${weeks} weeks`);
    assert.ok(times[0] > 420 && times.at(-1) < 1320);
    for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] >= 120);
  }
});

test("writes times", () => {
  assert.equal(potty.clock(0), "12:00 AM");
  assert.equal(potty.clock(765), "12:45 PM");
  assert.equal(potty.clock(1500), "1:00 AM");
});

test("each age in the list uses that many months", () => {
  const html = require("node:fs").readFileSync(require("node:path").join(__dirname, "../puppy-potty-schedule/index.html"), "utf8");
  const ages = [...html.matchAll(/\[(\d+), "(\d+) months"\]/g)].map((x) => [Number(x[1]), Number(x[2])]);
  assert.equal(ages.length, 4);
  for (const [weeks, months] of ages) assert.equal(potty.hoursAsleep(weeks), Math.min(8, months + 1), `${months} months`);
});

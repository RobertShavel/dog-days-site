const test = require("node:test");
const assert = require("node:assert/strict");
const potty = require("../assets/potty.js");

test("never waits longer than the limits, at any age or bedtime", () => {
  for (let weeks = 8; weeks <= 52; weeks++) {
    for (const [wake, bed] of [[360, 1320], [420, 1350], [540, 60], [420, 1020], [420, 120]]) {
      const plan = potty.schedule(weeks, wake, bed);
      const trips = plan.filter((x) => /outside/i.test(x.what));
      const bedtime = trips.find((x) => /then bed/.test(x.what)).at;
      const all = [...trips.map((x) => x.at), wake + 1440];
      for (let i = 1; i < all.length; i++) {
        const limit = all[i - 1] >= bedtime ? potty.hoursAsleep(weeks) : potty.hoursAwake(weeks);
        // Times are rounded to five minutes.
        assert.ok(all[i] - all[i - 1] <= limit * 60 + 5, `${weeks} weeks, ${wake}-${bed}: ${all[i - 1]} to ${all[i]}`);
      }
    }
  }
});

test("follows the published guide by age", () => {
  assert.equal(potty.hoursAwake(8), 1);
  assert.equal(potty.hoursAwake(14), 3);
  assert.equal(potty.hoursAsleep(14), 4);
  assert.equal(potty.hoursAsleep(52), 8);
});

const meals = (weeks, wake, bed) => potty.schedule(weeks, wake, bed)
    .filter((x) => /^(Breakfast|Lunch|Afternoon meal|Dinner)$/.test(x.what)).map((x) => x.at);

test("puppies get the usual number of meals for their age, always between waking and bed", () => {
  for (const [weeks, count] of [[8, 4], [10, 4], [12, 3], [24, 3], [26, 2], [52, 2]]) {
    for (let wake = 300; wake <= 660; wake += 60) {
      for (let hours = 10; hours <= 19; hours++) {
        const bed = wake + hours * 60;
        const times = meals(weeks, wake, bed % 1440);
        assert.equal(times.length, count, `${weeks} weeks, ${hours} hours`);
        assert.ok(times[0] > wake && times.at(-1) < bed);
        for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] >= 120);
      }
    }
  }
});

test("asks for times that make a normal day, and still allows a bedtime after midnight", () => {
  const at = (wake, bed) => potty.problem(potty.minutes(wake), potty.minutes(bed));
  assert.equal(at("07:00", "22:00"), "");
  assert.equal(at("09:00", "01:00"), "");
  assert.equal(at("07:00", "00:00"), "");
  assert.match(at("07:00", "16:00"), /at least 10 hours/);
  assert.match(at("07:00", "07:10"), /at least 10 hours/);
  assert.match(at("07:00", "06:00"), /no more than 19 hours/);
  assert.match(at("07:00", "07:00"), /can’t be the same/);
  assert.match(at("", "22:00"), /wake-up time/);
  assert.match(at("07:00", ""), /bedtime/);
  assert.match(at("", ""), /wake-up time and a bedtime/);
});

test("writes and reads times", () => {
  assert.equal(potty.clock(0), "12:00 AM");
  assert.equal(potty.clock(765), "12:45 PM");
  assert.equal(potty.clock(1500), "1:00 AM");
  assert.equal(potty.minutes("07:30"), 450);
  assert.equal(potty.minutes(""), null);
});

test("each age in the list uses that many months", () => {
  const html = require("node:fs").readFileSync(require("node:path").join(__dirname, "../puppy-potty-schedule/index.html"), "utf8");
  const ages = [...html.matchAll(/\[(\d+), "(\d+) months"\]/g)].map((x) => [Number(x[1]), Number(x[2])]);
  assert.equal(ages.length, 4);
  for (const [weeks, months] of ages) assert.equal(potty.hoursAsleep(weeks), Math.min(8, months + 1), `${months} months`);
});

const test = require("node:test");
const assert = require("node:assert/strict");
const potty = require("../assets/potty.js");

test("never waits longer than the limits, at any age or bedtime", () => {
  for (let weeks = 8; weeks <= 52; weeks++) {
    for (const [wake, bed] of [[360, 1320], [420, 1350], [540, 60], [480, 900]]) {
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

test("young puppies get lunch, older ones don't", () => {
  const meals = (weeks) => potty.schedule(weeks, 420, 1320).filter((x) => /^(Breakfast|Lunch|Dinner)$/.test(x.what)).length;
  assert.equal(meals(12), 3);
  assert.equal(meals(30), 2);
});

test("writes and reads times", () => {
  assert.equal(potty.clock(0), "12:00 AM");
  assert.equal(potty.clock(765), "12:45 PM");
  assert.equal(potty.clock(1500), "1:00 AM");
  assert.equal(potty.minutes("07:30"), 450);
  assert.equal(potty.minutes(""), null);
});

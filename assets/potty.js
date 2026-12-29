/* Works out a puppy's day from their age. Times are minutes after midnight and may pass 24 hours. */
(function (root) {
  "use strict";
  var DAY = 24 * 60;

  /** Hours between trips while awake. Kept under the longest a puppy can usually wait. */
  function hoursAwake(weeks) {
    if (weeks < 10) return 1;
    return Math.min(4, Math.max(2, Math.floor(weeks / 4.345)));
  }

  /** The American Kennel Club's guide: age in months plus one. Never more than 8. */
  function hoursAsleep(weeks) {
    return Math.min(8, Math.floor(weeks / 4.345) + 1);
  }

  function round5(minutes) { return Math.round(minutes / 5) * 5; }

  /** Evenly spaced trips between two times, so no wait is longer than the limit. */
  function between(start, end, hours) {
    var trips = Math.ceil((end - start) / (hours * 60)) - 1;
    var times = [];
    for (var i = 1; i <= trips; i++) times.push(round5(start + (end - start) * i / (trips + 1)));
    return times;
  }

  function schedule(weeks, wake, bed) {
    if (bed <= wake) bed += DAY;
    var long = bed - wake >= 10 * 60;
    var meals = [{at: wake + 30, name: "Breakfast"}];
    if (weeks < 26 && long) meals.push({at: round5(wake + (bed - 180 - wake) / 2 + 15), name: "Lunch"});
    if (long) meals.push({at: bed - 180, name: "Dinner"});

    var fixed = [{at: wake, what: "Wake up, then straight outside"}];
    meals.forEach(function (meal) { fixed.push({at: meal.at + 15, what: "Outside after " + meal.name.toLowerCase()}); });
    fixed.push({at: bed, what: "Last trip outside, then bed"});

    var plan = fixed.concat(meals.map(function (meal) { return {at: meal.at, what: meal.name}; }));
    for (var i = 1; i < fixed.length; i++) {
      between(fixed[i - 1].at, fixed[i].at, hoursAwake(weeks)).forEach(function (at) {
        plan.push({at: at, what: "Outside"});
      });
    }
    between(bed, wake + DAY, hoursAsleep(weeks)).forEach(function (at) {
      plan.push({at: at, what: "Quick, quiet trip outside", night: true});
    });
    return plan.sort(function (a, b) { return a.at - b.at; });
  }

  function clock(minutes) {
    var m = ((minutes % DAY) + DAY) % DAY;
    var hour = Math.floor(m / 60);
    return (hour % 12 || 12) + ":" + String(m % 60).padStart(2, "0") + (hour < 12 ? " AM" : " PM");
  }

  function minutes(text) {
    var match = /^(\d{1,2}):(\d{2})/.exec(text || "");
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
  }

  var api = {hoursAwake: hoursAwake, hoursAsleep: hoursAsleep, schedule: schedule, clock: clock, minutes: minutes};
  if (typeof module === "object" && module.exports) module.exports = api; else root.Potty = api;
})(typeof window === "undefined" ? this : window);

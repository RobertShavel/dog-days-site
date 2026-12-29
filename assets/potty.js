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

  /** How often puppies usually eat: four times a day until 12 weeks, three until 6 months, then two (Merck Veterinary Manual). */
  function mealNames(weeks) {
    if (weeks < 12) return ["Breakfast", "Lunch", "Afternoon meal", "Dinner"];
    return weeks < 26 ? ["Breakfast", "Lunch", "Dinner"] : ["Breakfast", "Dinner"];
  }

  /** What to fix before there can be a schedule, or "". Meals and trips need a day of a normal length. */
  function problem(wake, bed) {
    if (wake === null && bed === null) return "Enter a wake-up time and a bedtime.";
    if (wake === null) return "Enter a wake-up time.";
    if (bed === null) return "Enter a bedtime.";
    if (wake === bed) return "Wake-up time and bedtime can’t be the same.";
    var hours = ((bed - wake + DAY) % DAY) / 60;
    if (hours < 10) return "Choose a bedtime at least 10 hours after wake-up.";
    if (hours > 19) return "Choose a bedtime no more than 19 hours after wake-up.";
    return "";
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
    var names = mealNames(weeks), first = wake + 30, last = bed - 180;
    var meals = names.map(function (name, i) {
      return {at: round5(first + (last - first) * i / (names.length - 1)), name: name};
    });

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

  var api = {hoursAwake: hoursAwake, hoursAsleep: hoursAsleep, mealNames: mealNames, problem: problem, schedule: schedule, clock: clock, minutes: minutes};
  if (typeof module === "object" && module.exports) module.exports = api; else root.Potty = api;
})(typeof window === "undefined" ? this : window);

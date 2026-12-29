/* Keeps what someone types in this browser, so a reload doesn't lose it. Nothing is sent anywhere. */
(function () {
  "use strict";
  var key = "dog-days-sheet:" + location.pathname;
  var fields = function () { return Array.from(document.querySelectorAll("[data-keep]")); };
  var starting = {};

  /** Printed fields are cut off at the edge of their box, so paper gets a copy of the words that wraps. */
  function fillPrinted() {
    document.querySelectorAll(".sheet input, .sheet textarea").forEach(function (field) {
      var copy = field.nextElementSibling;
      if (!copy || !copy.classList.contains("printed")) {
        copy = document.createElement("div");
        copy.className = "printed";
        copy.setAttribute("aria-hidden", "true");
        field.after(copy);
      }
      copy.textContent = field.value.trim();
      copy.classList.toggle("lines", field.matches(".sheet > textarea"));
    });
  }

  function say(isSaved) {
    var note = document.querySelector("[data-saved]");
    if (note) note.textContent = isSaved ? "Saved only in this browser." : "This browser won’t save what you type. Print before you leave.";
  }

  window.Sheet = {
    restore: function () {
      fields().forEach(function (field) { starting[field.id] = field.value; });
      try {
        var saved = JSON.parse(localStorage.getItem(key) || "{}");
        fields().forEach(function (field) {
          if (typeof saved[field.id] !== "string") return;
          field.value = saved[field.id];
          // A choice that isn't offered anymore, such as a month that has passed.
          if (field.tagName === "SELECT" && field.selectedIndex < 0) field.value = starting[field.id];
        });
        // Reading can work where saving doesn't.
        localStorage.setItem(key + ":check", "1");
        localStorage.removeItem(key + ":check");
        say(true);
      } catch (error) { say(false); }
      fillPrinted();
    },
    save: function () {
      try {
        var all = {};
        fields().forEach(function (field) { all[field.id] = field.value; });
        localStorage.setItem(key, JSON.stringify(all));
        say(true);
      } catch (error) { say(false); }
      fillPrinted();
    },
    clear: function () {
      try { localStorage.removeItem(key); } catch (error) { /* Nothing was saved. */ }
      fields().forEach(function (field) { field.value = starting[field.id] || ""; });
      fillPrinted();
    }
  };

  window.addEventListener("beforeprint", fillPrinted);
  document.addEventListener("input", function (event) { if (event.target.matches("[data-keep]")) Sheet.save(); });
  document.addEventListener("click", function (event) {
    if (event.target.matches("[data-print]")) { fillPrinted(); window.print(); }
    if (event.target.matches("[data-clear]") && window.confirm("Clear everything on this sheet?")) {
      Sheet.clear();
      document.dispatchEvent(new Event("sheet-cleared"));
    }
  });
})();

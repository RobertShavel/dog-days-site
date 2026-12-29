/* Keeps what someone types on their own device, so a reload doesn't lose it. Nothing is sent anywhere. */
(function () {
  "use strict";
  var key = "dog-days-sheet:" + location.pathname;
  var fields = function () { return Array.from(document.querySelectorAll("[data-keep]")); };

  window.Sheet = {
    restore: function () {
      try {
        var saved = JSON.parse(localStorage.getItem(key) || "{}");
        fields().forEach(function (field) { if (typeof saved[field.id] === "string") field.value = saved[field.id]; });
      } catch (error) { /* Private browsing: the sheet still works, it just isn't kept. */ }
    },
    save: function () {
      try {
        var all = {};
        fields().forEach(function (field) { all[field.id] = field.value; });
        localStorage.setItem(key, JSON.stringify(all));
      } catch (error) { /* As above. */ }
    },
    clear: function () {
      try { localStorage.removeItem(key); } catch (error) { /* As above. */ }
      fields().forEach(function (field) { field.value = field.defaultValue || ""; });
    }
  };

  document.addEventListener("input", function (event) { if (event.target.matches("[data-keep]")) Sheet.save(); });
  document.addEventListener("click", function (event) {
    if (event.target.matches("[data-print]")) window.print();
    if (event.target.matches("[data-clear]") && window.confirm("Clear everything on this sheet?")) {
      Sheet.clear();
      document.dispatchEvent(new Event("sheet-cleared"));
    }
  });
})();

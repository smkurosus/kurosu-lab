document.addEventListener("DOMContentLoaded", function () {
  var header = document.querySelector("header");
  var menuBtn = document.querySelector(".menu-btn");
  if (header && menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Publications filter & search
  var tabs = document.querySelectorAll(".pub-tab");
  var sections = document.querySelectorAll(".pub-section");
  var searchInput = document.getElementById("pub-search");
  var countEl = document.getElementById("pub-count");

  if (tabs.length && sections.length) {
    var activeFilter = "all";

    function applyFilter() {
      var q = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var visibleTotal = 0;

      sections.forEach(function (sec) {
        var cat = sec.getAttribute("data-category");
        var catMatch = activeFilter === "all" || activeFilter === cat;
        var items = sec.querySelectorAll(".pub-item");
        var visibleInSec = 0;

        items.forEach(function (item) {
          var text = item.textContent.toLowerCase();
          var match = catMatch && (!q || text.indexOf(q) !== -1);
          item.classList.toggle("hidden", !match);
          if (match) {
            visibleInSec += 1;
            visibleTotal += 1;
          }
        });

        sec.classList.toggle("hidden", visibleInSec === 0);
      });

      if (countEl) {
        countEl.textContent = visibleTotal + (visibleTotal === 1 ? " entry shown" : " entries shown");
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          t.classList.remove("active");
          t.setAttribute("aria-pressed", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-pressed", "true");
        activeFilter = tab.getAttribute("data-filter") || "all";
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }

    applyFilter();
  }
});

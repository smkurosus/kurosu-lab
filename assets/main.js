document.addEventListener("DOMContentLoaded", function () {
  var header = document.querySelector("header");
  var menuBtn = document.querySelector(".menu-btn");
  var nav = header ? header.querySelector("nav") : null;

  function setMenuOpen(open) {
    if (!header || !menuBtn) return;
    header.classList.toggle("nav-open", open);
    document.body.classList.toggle("nav-locked", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  }

  if (header && menuBtn && nav) {
    if (!nav.id) nav.id = "primary-nav";
    menuBtn.setAttribute("aria-controls", nav.id);

    menuBtn.addEventListener("click", function () {
      setMenuOpen(!header.classList.contains("nav-open"));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && header.classList.contains("nav-open")) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (!header.classList.contains("nav-open")) return;
      if (header.contains(event.target)) return;
      setMenuOpen(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) setMenuOpen(false);
    });
  }

  var tabs = document.querySelectorAll(".pub-tab");
  var sections = document.querySelectorAll(".pub-section");
  var searchInput = document.getElementById("pub-search");
  var countEl = document.getElementById("pub-count");

  var programSelect = document.getElementById("pub-program");

  if (tabs.length && sections.length) {
    var activeFilter = "all";
    var activeProgram = "all";
    var hashFilters = {
      "#publications": "peer-reviewed",
      "#books": "books",
      "#patents": "patents"
    };
    var filterHashes = {
      "peer-reviewed": "#publications",
      books: "#books",
      patents: "#patents"
    };

    function itemMatchesFilter(item) {
      if (activeFilter === "all") return true;
      return item.getAttribute("data-category") === activeFilter;
    }

    function setActiveTab(filter) {
      activeFilter = filter || "all";
      tabs.forEach(function (tab) {
        var on = (tab.getAttribute("data-filter") || "all") === activeFilter;
        tab.classList.toggle("active", on);
        tab.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function syncHash(filter) {
      var next = filterHashes[filter] || "";
      var url = location.pathname + location.search + next;
      if (location.hash !== next) history.replaceState(null, "", url);
    }

    function scrollToFilter(filter) {
      var id = (filterHashes[filter] || "").slice(1);
      var section = id ? document.getElementById(id) : null;
      if (!section || section.classList.contains("hidden")) return;
      var heading = section.querySelector("h2") || section;
      heading.scrollIntoView({ block: "start" });
    }

    function applyHash(scroll) {
      var filter = hashFilters[location.hash];
      if (!filter) return;
      setActiveTab(filter);
      applyFilter();
      if (scroll) scrollToFilter(filter);
    }

    function itemMatchesProgram(item) {
      if (activeProgram === "all") return true;
      var programs = (item.getAttribute("data-programs") || "").split(/\s+/);
      return programs.indexOf(activeProgram) !== -1;
    }

    function applyFilter() {
      var q = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var visibleTotal = 0;

      sections.forEach(function (sec) {
        var items = sec.querySelectorAll(".pub-item");
        var visibleInSec = 0;

        items.forEach(function (item) {
          var text = item.textContent.toLowerCase();
          var match = itemMatchesFilter(item) && itemMatchesProgram(item) && (!q || text.indexOf(q) !== -1);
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
        var filter = tab.getAttribute("data-filter") || "all";
        setActiveTab(filter);
        applyFilter();
        syncHash(filter);
      });
    });

    if (searchInput) searchInput.addEventListener("input", applyFilter);
    if (programSelect) {
      var usedPrograms = {};
      document.querySelectorAll(".pub-item[data-programs]").forEach(function (item) {
        (item.getAttribute("data-programs") || "").split(/\s+/).forEach(function (id) {
          if (id) usedPrograms[id] = true;
        });
      });
      Array.prototype.slice.call(programSelect.options).forEach(function (option) {
        if (option.value !== "all" && !usedPrograms[option.value]) option.remove();
      });
      programSelect.addEventListener("change", function () {
        activeProgram = programSelect.value || "all";
        applyFilter();
      });
    }
    applyFilter();
    applyHash(true);
    window.addEventListener("hashchange", function () {
      if (hashFilters[location.hash]) applyHash(true);
      else if (!location.hash) {
        setActiveTab("all");
        applyFilter();
      }
    });
  }
});

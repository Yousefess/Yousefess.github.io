document.getElementById("year").textContent = new Date().getFullYear();

// clock
function updateClock() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  document.getElementById("topClock").textContent =
    days[d.getDay()] + " " + hh + ":" + mm;
}
updateClock();
setInterval(updateClock, 15000);

// theme toggle
function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  document
    .getElementById("themeColorMeta")
    .setAttribute("content", theme === "dark" ? "#150812" : "#F2EFEC");
}
document.getElementById("themeToggle").addEventListener("click", () => {
  const cur = document.documentElement.getAttribute("data-theme");
  setTheme(cur === "dark" ? "light" : "dark");
});

// ---- SPA TAB SYSTEM ----
const tabs = document.querySelectorAll(".tab");
const panes = {
  work: document.getElementById("pane-work"),
  experience: document.getElementById("pane-experience"),
  education: document.getElementById("pane-education"),
  publications: document.getElementById("pane-publications"),
  honors: document.getElementById("pane-honors"),
};

function activateTab(targetId) {
  tabs.forEach((t) =>
    t.classList.toggle("active", t.dataset.target === targetId),
  );
  Object.keys(panes).forEach((key) => {
    const pane = panes[key];
    if (!pane) return;
    if (key === targetId) {
      pane.classList.add("active");
      // trigger reveal + stagger animation each time the pane is shown
      const revealEl = pane.querySelector(".reveal");
      if (revealEl) {
        revealEl.classList.remove("in");
        // force reflow so the animation can replay
        void revealEl.offsetWidth;
        requestAnimationFrame(() => revealEl.classList.add("in"));
      }
      pane
        .querySelectorAll(".projects-grid, .acc-list, .simple-list")
        .forEach((el) => {
          el.classList.remove("in");
          void el.offsetWidth;
          requestAnimationFrame(() => el.classList.add("in"));
        });
    } else {
      pane.classList.remove("active");
    }
  });
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.target;
    if (target) activateTab(target);
  });
});

// ---- reveal on scroll ----
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.08, rootMargin: "0px 0px -30px 0px" },
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// ---- accordions (experience / education) ----
function toggleAcc(header) {
  const item = header.closest(".acc-item");
  item.classList.toggle("open");
}

// ---- publications accordion ----
function togglePub(row) {
  const isOpen = row.classList.contains("open");
  document.querySelectorAll(".pub-row.open").forEach((el) => {
    if (el !== row) el.classList.remove("open");
  });
  row.classList.toggle("open", !isOpen);
}

// wire up accordion / publication clicks (avoids inline onclick attrs)
document.querySelectorAll(".acc-header").forEach((header) => {
  header.addEventListener("click", () => toggleAcc(header));
});
document.querySelectorAll(".pub-row").forEach((row) => {
  row.addEventListener("click", () => togglePub(row));
  // keep the DOI link from also toggling the row
  const doiLink = row.querySelector(".pub-doi a");
  if (doiLink) {
    doiLink.addEventListener("click", (e) => e.stopPropagation());
  }
});

// ---- ensure first pane is active ----
activateTab("work");

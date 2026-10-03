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

// ---- theme system: light / dark / ubuntu, picked from a small popover ----
const THEME_COLORS = { light: "#F2EFEC", dark: "#0C0C0D", ubuntu: "#2C0F27" };

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  document
    .getElementById("themeColorMeta")
    .setAttribute("content", THEME_COLORS[theme] || THEME_COLORS.dark);
  document.querySelectorAll(".theme-opt").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.theme === theme));
  });
}

const themeToggle = document.getElementById("themeToggle");
const themePop = document.getElementById("themePop");

function openThemePop() {
  themePop.setAttribute("data-open", "true");
  themeToggle.setAttribute("aria-expanded", "true");
}
function closeThemePop() {
  themePop.setAttribute("data-open", "false");
  themeToggle.setAttribute("aria-expanded", "false");
}
function isThemePopOpen() {
  return themePop.getAttribute("data-open") === "true";
}

themeToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  if (isThemePopOpen()) closeThemePop();
  else openThemePop();
});
document.querySelectorAll(".theme-opt").forEach((btn) => {
  btn.addEventListener("click", () => {
    setTheme(btn.dataset.theme);
    closeThemePop();
  });
});
document.addEventListener("click", (e) => {
  if (isThemePopOpen() && !e.target.closest(".theme-picker-wrap")) {
    closeThemePop();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isThemePopOpen()) closeThemePop();
});
// reflect the theme the inline head script already applied, in the popover state
setTheme(document.documentElement.getAttribute("data-theme") || "dark");

// ---- boot sequence (skipped for reduced motion, and only once per session) ----
(function boot() {
  const overlay = document.getElementById("bootOverlay");
  const linesEl = document.getElementById("bootLines");
  if (!overlay || !linesEl) return;

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const seen = sessionStorage.getItem("bootSeen");

  if (prefersReduced || seen) {
    overlay.classList.add("done");
    overlay.remove();
    return;
  }
  sessionStorage.setItem("bootSeen", "1");

  const script = [
    "booting yousef@geospatial...",
    "mounting /projects /publications /experience ... ok",
    "starting geospatial-shell",
    "",
    "welcome.",
  ];

  let li = 0;
  let ci = 0;
  let buffer = "";

  function typeNext() {
    if (li >= script.length) {
      setTimeout(() => {
        overlay.classList.add("done");
        setTimeout(() => overlay.remove(), 650);
      }, 350);
      return;
    }
    const line = script[li];
    if (ci <= line.length) {
      buffer =
        script.slice(0, li).join("\n") +
        (li > 0 ? "\n" : "") +
        line.slice(0, ci);
      linesEl.innerHTML =
        buffer.replace(/</g, "&lt;") + '<span class="boot-cursor"></span>';
      ci++;
      setTimeout(typeNext, 10 + Math.random() * 18);
    } else {
      li++;
      ci = 0;
      setTimeout(typeNext, 70);
    }
  }
  typeNext();
})();

// ---- toast for playful window-control dots ----
function showToast(msg) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  requestAnimationFrame(() => toast.classList.add("show"));
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 1600);
}
const dotMessages = {
  "dot-close": "nice try, this window doesn't actually close",
  "dot-min": "nothing to minimize, it's a portfolio",
  "dot-max": "already full size on this screen",
};
document.querySelectorAll(".win-dots i[role='button']").forEach((dot) => {
  const key = ["dot-close", "dot-min", "dot-max"].find((c) =>
    dot.classList.contains(c),
  );
  const fire = () => showToast(dotMessages[key] || "¯\\_(ツ)_/¯");
  dot.addEventListener("click", fire);
  dot.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fire();
    }
  });
});

// ---- SPA TAB SYSTEM ----
const tabs = document.querySelectorAll(".tab");
const panes = {
  work: document.getElementById("pane-work"),
  experience: document.getElementById("pane-experience"),
  education: document.getElementById("pane-education"),
  publications: document.getElementById("pane-publications"),
  courses: document.getElementById("pane-courses"),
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
  const isOpen = item.classList.toggle("open");
  header.setAttribute("aria-expanded", String(isOpen));
}

// ---- publications accordion ----
function togglePub(row) {
  const isOpen = row.classList.contains("open");
  document.querySelectorAll(".pub-row.open").forEach((el) => {
    if (el !== row) {
      el.classList.remove("open");
      el.setAttribute("aria-expanded", "false");
    }
  });
  row.classList.toggle("open", !isOpen);
  row.setAttribute("aria-expanded", String(!isOpen));
}

// wire up accordion / publication clicks (avoids inline onclick attrs)
document.querySelectorAll(".acc-header").forEach((header) => {
  header.addEventListener("click", () => toggleAcc(header));
  header.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleAcc(header);
    }
  });
});
document.querySelectorAll(".pub-row").forEach((row) => {
  row.addEventListener("click", () => togglePub(row));
  row.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      togglePub(row);
    }
  });
  // keep the DOI link from also toggling the row
  const doiLink = row.querySelector(".pub-doi a");
  if (doiLink) {
    doiLink.addEventListener("click", (e) => e.stopPropagation());
  }
});

// ---- ensure first pane is active ----
activateTab("work");

// ---- subtle profile-photo tilt on pointer move (desktop only, very low intensity) ----
const photoCard = document.querySelector(".profile-photo");
if (
  photoCard &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches
) {
  photoCard.addEventListener("mousemove", (e) => {
    const r = photoCard.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    photoCard.style.setProperty("--tiltX", `${px * 6}deg`);
    photoCard.style.setProperty("--tiltY", `${-py * 6}deg`);
  });
  photoCard.addEventListener("mouseleave", () => {
    photoCard.style.setProperty("--tiltX", "0deg");
    photoCard.style.setProperty("--tiltY", "0deg");
  });
}

// ---- rotating role line (typewriter) ----
(function roleRotator() {
  const el = document.getElementById("roleRotator");
  if (!el) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const roles = [
    "Geospatial Data Scientist",
    "Trajectory Prediction Researcher",
    "GIS & Spatial AI",
    "Maritime · Cycling · Pedestrian Modeling",
  ];
  let ri = 0;
  let ci = roles[0].length;
  let deleting = true; // first action after the pause is to start deleting

  function tick() {
    const current = roles[ri];
    let delay;

    if (deleting) {
      ci--;
      el.textContent = current.slice(0, ci);
      if (ci <= 0) {
        deleting = false;
        ri = (ri + 1) % roles.length;
        delay = 400;
      } else {
        delay = 28;
      }
    } else {
      ci++;
      el.textContent = current.slice(0, ci);
      if (ci >= current.length) {
        deleting = true;
        delay = 1800;
      } else {
        delay = 48;
      }
    }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 1800);
})();

// ---- command palette ----
(function commandPalette() {
  const overlay = document.getElementById("cmdkOverlay");
  const input = document.getElementById("cmdkInput");
  const list = document.getElementById("cmdkList");
  const hintBtn = document.getElementById("cmdkHint");
  if (!overlay || !input || !list) return;

  const commands = [
    { label: "Projects", tag: "tab", run: () => activateTab("work") },
    { label: "Experience", tag: "tab", run: () => activateTab("experience") },
    { label: "Education", tag: "tab", run: () => activateTab("education") },
    {
      label: "Publications",
      tag: "tab",
      run: () => activateTab("publications"),
    },
    { label: "Honors", tag: "tab", run: () => activateTab("honors") },
    { label: "Courses", tag: "tab", run: () => activateTab("courses") },
    {
      label: "Mazandaran Handicrafts Web-GIS (GitHub)",
      tag: "project",
      run: () =>
        window.open(
          "https://github.com/Yousefess/MazandaranHandicrafts",
          "_blank",
        ),
    },
    {
      label: "Spatial Python Course",
      tag: "course",
      run: () =>
        window.open(
          "https://yousefess.github.io/spatial-python-course/",
          "_blank",
        ),
    },
    {
      label: "Google Scholar",
      tag: "link",
      run: () =>
        window.open(
          "https://scholar.google.com/citations?user=mWDkFcAAAAAJ&hl=en",
          "_blank",
        ),
    },
    {
      label: "GitHub",
      tag: "link",
      run: () => window.open("https://github.com/Yousefess", "_blank"),
    },
    {
      label: "LinkedIn",
      tag: "link",
      run: () =>
        window.open("https://www.linkedin.com/in/yousef-esmaeili/", "_blank"),
    },
    {
      label: "Download CV",
      tag: "action",
      run: () => window.open("assets/Yousef%20Esmaeili.pdf", "_blank"),
    },
    {
      label: "Email Yousef",
      tag: "action",
      run: () => (window.location.href = "mailto:yousefes@stu.nit.ac.ir"),
    },
    {
      label: "Switch to Light theme",
      tag: "theme",
      run: () => setTheme("light"),
    },
    {
      label: "Switch to Dark theme",
      tag: "theme",
      run: () => setTheme("dark"),
    },
    {
      label: "Switch to Ubuntu theme",
      tag: "theme",
      run: () => setTheme("ubuntu"),
    },
  ];

  let filtered = commands;
  let activeIndex = 0;

  function render() {
    list.innerHTML = "";
    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "cmdk-empty";
      empty.textContent = "No matches.";
      list.appendChild(empty);
      return;
    }
    filtered.forEach((cmd, i) => {
      const item = document.createElement("div");
      item.className = "cmdk-item" + (i === activeIndex ? " active" : "");
      item.setAttribute("role", "option");
      item.innerHTML = `<span>${cmd.label}</span><span class="cmdk-tag">${cmd.tag}</span>`;
      item.addEventListener("mouseenter", () => {
        activeIndex = i;
        render();
      });
      item.addEventListener("click", () => runActive());
      list.appendChild(item);
    });
  }

  function runActive() {
    const cmd = filtered[activeIndex];
    if (cmd) cmd.run();
    close();
  }

  function filterCommands(q) {
    const query = q.trim().toLowerCase();
    filtered = !query
      ? commands
      : commands.filter((c) => c.label.toLowerCase().includes(query));
    activeIndex = 0;
    render();
  }

  function open() {
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.setAttribute("data-open", "true"));
    input.value = "";
    filterCommands("");
    setTimeout(() => input.focus(), 50);
  }
  function close() {
    overlay.setAttribute("data-open", "false");
    setTimeout(() => {
      overlay.hidden = true;
    }, 180);
  }
  function isOpen() {
    return !overlay.hidden;
  }

  input.addEventListener("input", () => filterCommands(input.value));
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIndex = Math.min(activeIndex + 1, filtered.length - 1);
      render();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIndex = Math.max(activeIndex - 1, 0);
      render();
    } else if (e.key === "Enter") {
      e.preventDefault();
      runActive();
    } else if (e.key === "Escape") {
      close();
    }
  });
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });
  if (hintBtn) hintBtn.addEventListener("click", open);

  document.addEventListener("keydown", (e) => {
    const tag = (e.target.tagName || "").toLowerCase();
    const typing = tag === "input" || tag === "textarea";

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      isOpen() ? close() : open();
      return;
    }
    if (e.key === "/" && !typing && !isOpen()) {
      e.preventDefault();
      open();
    }
  });
})();

// ---- keyboard shortcuts: 1-5 jump tabs (ignored while typing) ----
const tabOrder = [
  "work",
  "experience",
  "education",
  "publications",
  "honors",
  "courses",
];
document.addEventListener("keydown", (e) => {
  const tag = (e.target.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || e.metaKey || e.ctrlKey) return;
  const idx = Number(e.key) - 1;
  if (idx >= 0 && idx < tabOrder.length) activateTab(tabOrder[idx]);
});

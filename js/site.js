const root = document.documentElement;
const themeKey = "adeseto-theme";
const introKey = "adeseto-intro-seen";

const saved = localStorage.getItem(themeKey);
if (saved === "dark") {
  root.dataset.theme = "dark";
} else {
  root.removeAttribute("data-theme");
}

const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const themeButton = document.querySelector("[data-theme-toggle]");
if (themeButton) {
  const syncTheme = () => {
    const dark = root.dataset.theme === "dark";
    themeButton.setAttribute("aria-pressed", dark ? "true" : "false");
    themeButton.setAttribute(
      "aria-label",
      dark ? "Switch to light theme" : "Switch to dark theme"
    );
  };
  syncTheme();
  themeButton.addEventListener("click", () => {
    const dark = root.dataset.theme === "dark";
    if (dark) {
      root.removeAttribute("data-theme");
      localStorage.setItem(themeKey, "light");
    } else {
      root.dataset.theme = "dark";
      localStorage.setItem(themeKey, "dark");
    }
    syncTheme();
  });
}

const navToggle = document.querySelector("[data-nav-toggle]");
const siteNav = document.querySelector("[data-site-nav]");
const navBackdrop = document.querySelector("[data-nav-backdrop]");
const navClose = document.querySelector("[data-nav-close]");

if (navToggle && siteNav) {
  const setNavOpen = (open) => {
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    siteNav.classList.toggle("open", open);
    navBackdrop?.classList.toggle("visible", open);
    document.body.classList.toggle("drawer-open", open);
    root.classList.toggle("nav-open", open);
  };
  const closeNav = () => setNavOpen(false);
  const openNav = () => setNavOpen(true);
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    if (isOpen) closeNav();
    else openNav();
  });
  navClose?.addEventListener("click", closeNav);
  navBackdrop?.addEventListener("click", closeNav);
  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNav);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });
}

document.querySelectorAll("[data-slide-rail]").forEach((rail) => {
  const wrap = rail.closest(".slide-rail-wrap");
  const prev = wrap?.querySelector("[data-slide-prev]");
  const next = wrap?.querySelector("[data-slide-next]");
  const step = () => Math.min(360, rail.clientWidth * 0.82);
  prev?.addEventListener("click", () => {
    rail.scrollBy({ left: -step(), behavior: motion ? "auto" : "smooth" });
  });
  next?.addEventListener("click", () => {
    rail.scrollBy({ left: step(), behavior: motion ? "auto" : "smooth" });
  });
});

const header = document.querySelector("[data-header]");
if (header) {
  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

const backTop = document.querySelector("[data-back-top]");
if (backTop) {
  const toggleTop = () => {
    backTop.hidden = window.scrollY < 480;
  };
  toggleTop();
  window.addEventListener("scroll", toggleTop, { passive: true });
  backTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: motion ? "auto" : "smooth" });
  });
}

if (!motion && "IntersectionObserver" in window) {
  const nodes = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );
  nodes.forEach((node, index) => {
    node.classList.add("wait");
    node.style.setProperty("--d", String(index % 8));
    observer.observe(node);
  });
} else {
  document.querySelectorAll(".reveal.wait, .reveal").forEach((node) => {
    node.classList.remove("wait");
    node.classList.add("in");
  });
}

const progress = document.querySelector("[data-progress]");
if (progress) {
  const paint = () => {
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const amount = height > 0 ? (window.scrollY / height) * 100 : 0;
    progress.style.width = `${amount}%`;
  };
  paint();
  window.addEventListener("scroll", paint, { passive: true });
  window.addEventListener("resize", paint);
}


const counters = document.querySelectorAll("[data-count]");
if (counters.length && "IntersectionObserver" in window) {
  const format = (el, value) => {
    const decimals = Number(el.dataset.decimals || 0);
    const number = decimals
      ? value.toFixed(decimals)
      : Math.round(value).toLocaleString("en-US");
    return `${el.dataset.prefix || ""}${number}${el.dataset.suffix || ""}`;
  };
  const run = (el) => {
    const target = Number(el.dataset.count);
    if (motion) {
      el.textContent = format(el, target);
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = format(el, target * eased);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        run(entry.target);
        counterObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.6 }
  );
  counters.forEach((el) => counterObserver.observe(el));
}

const ANAGRAM_WORDS = [
  { word: "CREATIVITY", hint: "What portfolios negotiate with." },
  { word: "STRATEGY", hint: "Plans that survive contact with reality." },
  { word: "INSIGHT", hint: "What turns data into a decision." },
  { word: "DESIGN", hint: "Intent made visible." },
  { word: "CURIOUS", hint: "A durable professional defect." },
  { word: "IMPACT", hint: "The part that must be measurable, or honest." },
  { word: "IDEAS", hint: "Messy until someone edits them." },
];

const INTRO_LINES = [
  "Calibrating creativity. Negotiating with pixels. Almost there.",
  "Preparing an unreasonable amount of attention to detail…",
  "Good things take time. Great portfolios take questionable amounts of coffee.",
];

const WIN_LINES = [
  "Excellent. Your neurons are officially employed.",
  "Correct. You may proceed with unreasonable confidence.",
  "Yes. The letters have surrendered.",
];

const shuffleLetters = (word) => {
  const chars = word.split("");
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  const scrambled = chars.join("");
  return scrambled === word ? shuffleLetters(word) : scrambled;
};

const pick = (list) => list[Math.floor(Math.random() * list.length)];

const initIntro = () => {
  const shell = document.querySelector("[data-intro]");
  if (!shell || document.body.dataset.page !== "home") return;

  const seen = sessionStorage.getItem(introKey);
  const finish = () => {
    sessionStorage.setItem(introKey, "1");
    shell.classList.add("out");
    document.body.classList.remove("intro-active");
    window.setTimeout(() => shell.remove(), motion ? 0 : 520);
  };

  if (seen) {
    shell.remove();
    return;
  }

  document.body.classList.add("intro-active");

  const lineEl = shell.querySelector("[data-intro-line]");
  const timerEl = shell.querySelector("[data-intro-timer]");
  const barEl = shell.querySelector("[data-intro-bar]");
  const scrambleEl = shell.querySelector("[data-intro-scramble]");
  const inputEl = shell.querySelector("[data-intro-input]");
  const feedbackEl = shell.querySelector("[data-intro-feedback]");
  const hintEl = shell.querySelector("[data-intro-hint]");
  const skipBtn = shell.querySelector("[data-intro-skip]");
  const submitBtn = shell.querySelector("[data-intro-submit]");
  const hintBtn = shell.querySelector("[data-intro-hint-btn]");

  const puzzle = pick(ANAGRAM_WORDS);
  const scrambled = shuffleLetters(puzzle.word);
  if (lineEl) lineEl.textContent = pick(INTRO_LINES);
  if (scrambleEl) scrambleEl.textContent = scrambled;

  const INTRO_MS = 3 * 60 * 1000;
  const duration = motion ? 1200 : INTRO_MS;
  const start = performance.now();
  let raf = 0;

  const formatIntroTime = (ms) => {
    const total = Math.ceil(ms / 1000);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const tick = (now) => {
    const elapsed = now - start;
    const remaining = Math.max(0, duration - elapsed);
    const pct = Math.min(100, (elapsed / duration) * 100);
    if (timerEl) timerEl.textContent = formatIntroTime(remaining);
    if (barEl) barEl.style.width = `${pct}%`;
    if (remaining <= 0) {
      finish();
      return;
    }
    raf = requestAnimationFrame(tick);
  };

  if (motion) {
    if (timerEl) timerEl.textContent = "00:00";
    if (barEl) barEl.style.width = "100%";
    window.setTimeout(finish, 400);
  } else {
    raf = requestAnimationFrame(tick);
  }

  const checkAnswer = () => {
    if (!inputEl || !feedbackEl) return;
    const value = inputEl.value.trim().toUpperCase();
    if (!value) return;
    if (value === puzzle.word) {
      feedbackEl.textContent = pick(WIN_LINES);
      feedbackEl.dataset.state = "ok";
    } else {
      feedbackEl.textContent = "Not quite. The letters are judging you gently.";
      feedbackEl.dataset.state = "no";
    }
  };

  skipBtn?.addEventListener("click", () => {
    cancelAnimationFrame(raf);
    finish();
  });

  submitBtn?.addEventListener("click", checkAnswer);
  inputEl?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") checkAnswer();
  });

  hintBtn?.addEventListener("click", () => {
    if (hintEl) {
      hintEl.hidden = false;
      hintEl.textContent = puzzle.hint;
    }
  });

  shell.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      cancelAnimationFrame(raf);
      finish();
    }
  });
};

initIntro();
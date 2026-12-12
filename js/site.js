const root = document.documentElement;
const key = "adeseto-theme";
const saved = localStorage.getItem(key);
if (saved === "light" || saved === "paper" || saved === "dark") {
  root.dataset.theme = saved === "paper" ? "light" : saved;
}

const button = document.querySelector("[data-theme-toggle]");
if (button) {
  const sync = () => {
    const light = root.dataset.theme === "light";
    button.setAttribute("aria-pressed", light ? "true" : "false");
    button.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  };
  sync();
  button.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    localStorage.setItem(key, next);
    sync();
  });
}

const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!motion && "IntersectionObserver" in window) {
  const nodes = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.16 });

  nodes.forEach((node) => {
    node.classList.add("wait");
    observer.observe(node);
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

document.addEventListener("pointermove", (event) => {
  const surface = event.target.closest(".card, .paths a, .page");
  if (!surface) return;
  const box = surface.getBoundingClientRect();
  surface.style.setProperty("--mx", `${event.clientX - box.left}px`);
  surface.style.setProperty("--my", `${event.clientY - box.top}px`);
});

const counters = document.querySelectorAll("[data-count]");
if (counters.length && "IntersectionObserver" in window) {
  const format = (el, value) => {
    const decimals = Number(el.dataset.decimals || 0);
    const number = decimals ? value.toFixed(decimals) : Math.round(value).toLocaleString("en-US");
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
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      run(entry.target);
      counterObserver.unobserve(entry.target);
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => counterObserver.observe(el));
}

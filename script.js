// Delivery Local Food — page behaviour
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  const header = document.getElementById("header");
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.querySelectorAll(".nav__link");

  // Header shadow on scroll
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    navToggle.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
  };
  navToggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // Active nav link by section in view
  const sections = document.querySelectorAll("main section[id]");
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) =>
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id)
      );
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => spy.observe(s));

  // Reveal on scroll
  const revealer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => revealer.observe(el));

  // Count-up stats
  const counter = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count);
      const start = performance.now();
      const duration = 1200;
      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach((el) => counter.observe(el));

  // Product filters
  const filters = document.querySelectorAll(".filter");
  const products = document.querySelectorAll(".product");
  const applyFilter = (value) => {
    filters.forEach((btn) => {
      const active = btn.dataset.filter === value;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    products.forEach((card) => {
      const show = value === "all" || card.dataset.category === value;
      card.classList.toggle("is-hidden", !show);
      if (show) card.classList.add("is-visible");
    });
  };
  filters.forEach((btn) => btn.addEventListener("click", () => applyFilter(btn.dataset.filter)));
  document.querySelectorAll("[data-jump]").forEach((link) =>
    link.addEventListener("click", () => applyFilter(link.dataset.jump))
  );

  // Toast
  const toast = document.getElementById("toast");
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  };

  // Cart counter (front-end only)
  const cartCount = document.getElementById("cartCount");
  const cartLink = cartCount.closest(".cart");
  let count = 0;
  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      count += 1;
      cartCount.textContent = count;
      cartLink.setAttribute("aria-label", `Cart, ${count} item${count === 1 ? "" : "s"}`);
      cartCount.classList.remove("bump");
      void cartCount.offsetWidth;
      cartCount.classList.add("bump");

      const label = btn.textContent;
      btn.textContent = "Added";
      btn.classList.add("is-added");
      setTimeout(() => { btn.textContent = label; btn.classList.remove("is-added"); }, 1200);
      showToast(`${btn.dataset.name} added to cart`);
    });
  });

  // Contact form validation (front-end only; connect to a backend or form service to receive messages)
  const form = document.getElementById("contactForm");
  const success = document.getElementById("formSuccess");
  const rules = {
    name: (v) => v.trim().length >= 2 || "Enter your name.",
    phone: (v) => /^[+\d][\d\s-]{6,}$/.test(v.trim()) || "Enter a valid phone number.",
    message: (v) => v.trim().length >= 10 || "Write at least 10 characters.",
  };
  const validate = (field) => {
    const rule = rules[field.name];
    if (!rule) return true;
    const result = rule(field.value);
    const error = field.parentElement.querySelector(".form__error");
    const ok = result === true;
    field.classList.toggle("is-invalid", !ok);
    field.setAttribute("aria-invalid", String(!ok));
    error.textContent = ok ? "" : result;
    return ok;
  };
  Object.keys(rules).forEach((name) => {
    const field = form.elements[name];
    field.addEventListener("blur", () => validate(field));
    field.addEventListener("input", () => { if (field.classList.contains("is-invalid")) validate(field); });
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = Object.keys(rules).map((n) => form.elements[n]);
    const allOk = fields.map(validate).every(Boolean);
    if (!allOk) {
      fields.find((f) => f.classList.contains("is-invalid")).focus();
      return;
    }
    form.reset();
    success.hidden = false;
    setTimeout(() => { success.hidden = true; }, 5000);
  });

  // Footer year
  document.getElementById("year").textContent = new Date().getFullYear();
})();

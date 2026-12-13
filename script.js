// Delivery Local Food — page behaviour
// Plain JavaScript. GSAP (assets/vendor) is used for motion when it is loaded;
// every feature still works without it.
(function () {
  "use strict";

  const root = document.documentElement;
  root.classList.remove("no-js");

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isMobile = () => window.matchMedia("(max-width: 900px)").matches;
  const gsap = !reduceMotion && window.gsap ? window.gsap : null;
  if (gsap && window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  const money = (n) => "$" + Number(n).toFixed(2);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const AVAIL = { in_stock: "In stock", low_stock: "Only a few left", sold_out: "Sold out" };

  /* ---------- Page loader and hero intro ---------- */
  const loader = $("#pageLoader");
  const heroCopy = $(".hero__copy");
  const heroVisual = $(".hero__visual");
  if (gsap) {
    heroCopy.classList.remove("reveal");
    heroVisual.classList.remove("reveal");
    gsap.set([...heroCopy.children], { opacity: 0, y: 28 });
    gsap.set(".hero__tile", { opacity: 0, scale: 0.9, y: 20 });
    gsap.set(".hero__ribbon", { opacity: 0, y: -10 });
  }
  const startIntro = () => {
    loader.classList.add("is-done");
    if (!gsap) return;
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .to([...heroCopy.children], { opacity: 1, y: 0, duration: 0.8, stagger: 0.09 }, 0.1)
      .to(".hero__tile", { opacity: 1, scale: 1, y: 0, duration: 0.8, stagger: 0.1 }, 0.25)
      .to(".hero__ribbon", { opacity: 1, y: 0, duration: 0.5 }, 0.7);
  };
  if (document.readyState === "complete") startIntro();
  else window.addEventListener("load", startIntro);
  setTimeout(() => loader.classList.contains("is-done") || startIntro(), 2500); // safety net

  /* ---------- Header, progress bar, nav ---------- */
  const header = $("#header");
  const progress = $("#scrollProgress");
  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const nav = $("#nav");
  const navToggle = $("#navToggle");
  const navLinks = $$(".nav__link");
  const indicator = $(".nav__indicator");
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    $("use", navToggle).setAttribute("href", open ? "#i-close" : "#i-menu");
  };
  navToggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

  const moveIndicator = (link) => {
    if (!link || isMobile()) return;
    indicator.style.width = link.offsetWidth + "px";
    indicator.style.transform = `translateX(${link.offsetLeft}px)`;
  };
  const activeLink = () => navLinks.find((l) => l.classList.contains("is-active"));
  navLinks.forEach((link) => link.addEventListener("mouseenter", () => moveIndicator(link)));
  $(".nav__list").addEventListener("mouseleave", () => moveIndicator(activeLink()));
  window.addEventListener("resize", () => moveIndicator(activeLink()));
  document.fonts && document.fonts.ready.then(() => moveIndicator(activeLink()));
  moveIndicator(activeLink());

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id));
      moveIndicator(activeLink());
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => spy.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => revealer.observe(el));

  /* ---------- Count-up stats ---------- */
  const countUp = (el) => {
    const target = Number(el.dataset.count);
    if (reduceMotion) { el.textContent = target; return; }
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / 1400, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const counter = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      countUp(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => counter.observe(el));
  // Hover a stat to replay its count
  $$(".stats li").forEach((li) => li.addEventListener("mouseenter", () => countUp($(".stats__num", li))));

  /* ---------- Living effects: parallax, magnetic buttons, ripple ---------- */
  const hero = $(".hero");
  const heroPhoto = $("#heroPhoto");
  if (gsap && finePointer) {
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(heroPhoto, { rotationY: x * 8, rotationX: -y * 8, transformPerspective: 900, duration: 0.8, ease: "power2.out" });
      gsap.to(".blob--1", { x: x * 40, y: y * 30, duration: 1.2, ease: "power2.out" });
      gsap.to(".blob--2", { x: x * -50, y: y * -30, duration: 1.2, ease: "power2.out" });
      gsap.to(".float-leaf", { x: x * 24, y: y * 18, duration: 1, ease: "power2.out", stagger: 0.03 });
    });
    hero.addEventListener("mouseleave", () => gsap.to(heroPhoto, { rotationY: 0, rotationX: 0, duration: 0.8 }));
  }
  if (gsap && window.ScrollTrigger) {
    gsap.to(".hero__visual", { yPercent: 12, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__bg", { yPercent: 25, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    gsap.fromTo(".about__media", { y: 40 }, { y: -40, ease: "none", scrollTrigger: { trigger: "#about", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from(".feature__icon", { scale: 0.4, rotation: -30, opacity: 0, duration: 0.7, ease: "back.out(2)", stagger: 0.12, scrollTrigger: { trigger: ".features", start: "top 80%" } });
  }

  const bindMagnetic = (el) => {
    if (!finePointer || reduceMotion) return;
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transition = "transform .15s ease-out";
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transition = "transform .5s cubic-bezier(.2,1.6,.4,1)";
      el.style.transform = "";
    });
  };
  $$(".magnetic").forEach(bindMagnetic);

  document.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn || reduceMotion) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    btn.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  });

  /* ---------- Toasts ---------- */
  const toasts = $("#toasts");
  const toast = (msg, type = "success") => {
    const el = document.createElement("div");
    el.className = "toast" + (type === "error" ? " toast--error" : "");
    el.innerHTML = `<span class="toast__icon">${icon(type === "error" ? "alert" : "check")}</span><span>${esc(msg)}</span>`;
    toasts.appendChild(el);
    while (toasts.children.length > 3) toasts.firstElementChild.remove();
    if (gsap) gsap.fromTo(el, { y: 24, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.8)" });
    setTimeout(() => {
      if (gsap) gsap.to(el, { y: 12, opacity: 0, duration: 0.3, onComplete: () => el.remove() });
      else el.remove();
    }, 2600);
  };

  /* ---------- Cart (kept in this browser) ---------- */
  const cartLink = $(".cart");
  const cartCount = $("#cartCount");
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem("dlf-cart") || "{}"); } catch (_) { cart = {}; }
  const renderCart = (bump) => {
    const n = Object.values(cart).reduce((a, b) => a + b, 0);
    cartCount.textContent = n;
    cartLink.setAttribute("aria-label", `Cart, ${n} item${n === 1 ? "" : "s"}`);
    if (bump) {
      cartCount.classList.remove("bump");
      cartLink.classList.remove("is-bumped");
      void cartCount.offsetWidth;
      cartCount.classList.add("bump");
      cartLink.classList.add("is-bumped");
    }
  };
  const addToCart = (product, qty = 1) => {
    if (product.availability === "sold_out") {
      toast(`${product.name} is sold out today`, "error");
      return false;
    }
    cart[product.slug] = (cart[product.slug] || 0) + qty;
    try { localStorage.setItem("dlf-cart", JSON.stringify(cart)); } catch (_) { /* storage blocked */ }
    renderCart(true);
    toast(`${qty} × ${product.name} added to cart`);
    return true;
  };
  renderCart(false);

  /* ---------- Products: load, filter, sort, render ---------- */
  const grid = $("#productGrid");
  const chipsEl = $("#categoryChips");
  const searchEl = $("#productSearch");
  const sortEl = $("#productSort");
  const emptyEl = $("#emptyState");
  const errorEl = $("#errorState");
  const countEl = $("#resultCount");
  const state = { products: [], categories: [], search: "", category: "all", sort: "popular" };
  const catName = (id) => (state.categories.find((c) => c.id === id) || {}).name || id;
  const bySlug = (slug) => state.products.find((p) => p.slug === slug);

  const showSkeletons = (n = 6) => {
    grid.setAttribute("aria-busy", "true");
    grid.innerHTML = Array.from({ length: n }, () => `
      <div class="product skeleton" aria-hidden="true">
        <div class="product__media"></div>
        <div class="product__body">
          <span class="sk-line sk-line--sm"></span>
          <span class="sk-line sk-line--lg"></span>
          <span class="sk-line"></span>
          <span class="sk-line sk-line--sm"></span>
        </div>
      </div>`).join("");
  };

  const apiBase = ($('meta[name="api-base"]') || {}).content || "";
  const fetchMenu = async () => {
    if (apiBase) {
      const res = await fetch(apiBase.replace(/\/$/, "") + "/products", { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`The server answered ${res.status}.`);
      const body = await res.json();
      return Array.isArray(body) ? { products: body, categories: [] } : { products: body.data || body.products, categories: body.categories || [] };
    }
    if (!window.DLF_DATA) throw new Error("The product data file did not load.");
    await new Promise((r) => setTimeout(r, 450)); // let the skeleton show briefly
    return window.DLF_DATA;
  };

  const loadMenu = async () => {
    errorEl.hidden = true;
    emptyEl.hidden = true;
    grid.hidden = false;
    showSkeletons();
    try {
      const data = await fetchMenu();
      state.products = data.products || [];
      state.categories = data.categories && data.categories.length
        ? data.categories
        : [...new Set(state.products.map((p) => p.category))].map((id) => ({ id, name: id }));
      const stat = $("#statDishes");
      if (stat) stat.dataset.count = state.products.length;
      renderChips();
      renderProducts();
    } catch (err) {
      grid.hidden = true;
      grid.innerHTML = "";
      $("#errorText").textContent = err.message || "Check your connection and try again.";
      errorEl.hidden = false;
      toast("Could not load the menu", "error");
    } finally {
      grid.setAttribute("aria-busy", "false");
    }
  };

  const renderChips = () => {
    const count = (id) => state.products.filter((p) => id === "all" || p.category === id).length;
    chipsEl.innerHTML = [{ id: "all", name: "All" }, ...state.categories].map((c) => `
      <button class="chip${c.id === state.category ? " is-active" : ""}" type="button" data-category="${esc(c.id)}" aria-pressed="${c.id === state.category}">
        ${esc(c.name)}<span class="chip__count">${count(c.id)}</span>
      </button>`).join("");
  };

  const visibleProducts = () => {
    const q = state.search.trim().toLowerCase();
    const list = state.products.filter((p) =>
      (state.category === "all" || p.category === state.category) &&
      (!q || [p.name, p.short, p.description, catName(p.category)].join(" ").toLowerCase().includes(q))
    );
    const sorters = {
      popular: (a, b) => (b.popularity || 0) - (a.popularity || 0),
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return list.sort(sorters[state.sort] || sorters.popular);
  };

  const cardHTML = (p) => {
    const img = p.images && p.images[0];
    const soldOut = p.availability === "sold_out";
    return `
      <article class="product${soldOut ? " is-soldout" : ""}" data-slug="${esc(p.slug)}">
        <div class="product__media">
          <div class="product__badges">${p.bestSeller ? '<span class="badge-pill">Best seller</span>' : "<span></span>"}</div>
          ${img ? `<img class="is-loading" src="${esc(img.src)}" alt="${esc(img.alt)}" loading="lazy"${img.position ? ` style="object-position:${esc(img.position)}"` : ""}>` : ""}
          <div class="product__actions">
            <button class="btn btn--light" type="button" data-action="view">${icon("eye")} Quick view</button>
            <button class="btn btn--primary" type="button" data-action="add"${soldOut ? " disabled" : ""}>${icon(soldOut ? "close" : "cart")} ${soldOut ? "Sold out" : "Add"}</button>
          </div>
        </div>
        <div class="product__body">
          <div class="product__top">
            <span class="product__cat">${esc(catName(p.category))}</span>
            <span class="avail avail--${esc(p.availability)}">${AVAIL[p.availability] || ""}</span>
          </div>
          <h3 class="product__name">${esc(p.name)}</h3>
          <p class="product__desc">${esc(p.short)}</p>
          <div class="product__foot">
            <p class="product__price">${money(p.price)} <span>/ ${esc(p.unit || "portion")}</span></p>
          </div>
        </div>
      </article>`;
  };

  const renderProducts = () => {
    const list = visibleProducts();
    countEl.textContent = `${list.length} dish${list.length === 1 ? "" : "es"}`;
    emptyEl.hidden = list.length > 0;
    grid.hidden = list.length === 0;
    grid.innerHTML = list.map(cardHTML).join("");
    $$("img", grid).forEach((img) => {
      const done = () => img.classList.remove("is-loading");
      if (img.complete) done();
      img.addEventListener("load", done);
      img.addEventListener("error", () => { img.remove(); });
    });
    if (gsap) gsap.from($$(".product", grid), { opacity: 0, y: 30, scale: 0.97, duration: 0.55, ease: "power3.out", stagger: 0.06, clearProps: "all" });
  };

  chipsEl.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    state.category = chip.dataset.category;
    $$(".chip", chipsEl).forEach((c) => {
      const on = c === chip;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", String(on));
    });
    renderProducts();
  });
  let searchTimer;
  searchEl.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.search = searchEl.value; renderProducts(); }, 180);
  });
  sortEl.addEventListener("change", () => { state.sort = sortEl.value; renderProducts(); });
  $("#clearFilters").addEventListener("click", () => {
    state.search = ""; state.category = "all"; searchEl.value = "";
    renderChips(); renderProducts(); searchEl.focus();
  });
  $("#retryLoad").addEventListener("click", loadMenu);

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".product[data-slug]");
    if (!card) return;
    const product = bySlug(card.dataset.slug);
    const action = e.target.closest("[data-action]");
    if (action && action.dataset.action === "add") {
      if (addToCart(product)) {
        action.innerHTML = `${icon("check")} Added`;
        setTimeout(() => { action.innerHTML = `${icon("cart")} Add`; }, 1200);
      }
      return;
    }
    openModal(product);
  });

  // Hero tiles and footer links open a product
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-product]");
    if (!trigger) return;
    const product = bySlug(trigger.dataset.product);
    if (!product) return; // menu not loaded yet: fall back to the link's normal jump
    e.preventDefault();
    openModal(product);
  });

  /* ---------- Product popup ---------- */
  const modal = $("#productModal");
  const dialog = $(".modal__dialog", modal);
  const overlay = $(".modal__overlay", modal);
  const qtyValue = $("#qtyValue");
  const addBtn = $("#modalAdd");
  let current = null;
  let qty = 1;
  let lastFocus = null;
  let scrollbarComp = 0;

  const lockScroll = (on) => {
    if (on) {
      scrollbarComp = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = scrollbarComp ? scrollbarComp + "px" : "";
      document.body.classList.add("is-locked");
    } else {
      document.body.classList.remove("is-locked");
      document.body.style.paddingRight = "";
    }
  };

  const fillModal = (p) => {
    current = p;
    qty = 1;
    qtyValue.textContent = qty;
    $("#modalCategory").textContent = catName(p.category);
    const avail = $("#modalAvail");
    avail.className = `avail avail--${p.availability}`;
    avail.textContent = p.availability === "low_stock" && p.stock ? `Only ${p.stock} left` : AVAIL[p.availability] || "";
    $("#modalTitle").textContent = p.name;
    $("#modalPrice").innerHTML = `${money(p.price)} <span>/ ${esc(p.unit || "portion")}</span>`;
    $("#modalDesc").textContent = p.description || p.short;
    const soldOut = p.availability === "sold_out";
    addBtn.disabled = soldOut;
    addBtn.classList.remove("is-success");
    $(".modal__add-label", addBtn).textContent = soldOut ? "Sold out today" : `Add to cart · ${money(p.price)}`;
    $("#qtyMinus").disabled = true;
    $("#qtyPlus").disabled = soldOut;

    const related = state.products
      .filter((o) => o.slug !== p.slug)
      .sort((a, b) => (b.category === p.category) - (a.category === p.category) || (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 3);
    $("#related").hidden = related.length === 0;
    $("#relatedList").innerHTML = related.map((r) => `
      <button class="related__item" type="button" data-related="${esc(r.slug)}">
        <img src="${esc(r.images[0].src)}" alt="${esc(r.images[0].alt)}" loading="lazy">
        <strong>${esc(r.name)}</strong><span>${money(r.price)}</span>
      </button>`).join("");

    gallery.load(p.images || []);
    const body = $(".modal__body", modal);
    body.scrollTop = 0;
    dialog.scrollTop = 0;
  };

  const openModal = (p) => {
    if (!p) return;
    lastFocus = document.activeElement;
    fillModal(p);
    modal.hidden = false;
    lockScroll(true);
    if (gsap) {
      gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
      if (isMobile()) gsap.fromTo(dialog, { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: "power3.out" });
      else gsap.fromTo(dialog, { opacity: 0, scale: 0.9, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.4)" });
      gsap.from($$(".modal__body > *", modal), { opacity: 0, y: 16, duration: 0.45, stagger: 0.05, delay: 0.12, ease: "power2.out", clearProps: "opacity,transform" });
    }
    $(".modal__close", modal).focus({ preventScroll: true });
  };

  let closing = false;
  const closeModal = () => {
    if (modal.hidden || closing) return;
    closing = true;
    const finish = () => {
      modal.hidden = true;
      closing = false;
      gallery.unzoom();
      lockScroll(false);
      if (gsap) gsap.set([dialog, overlay], { clearProps: "all" });
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    if (!gsap) return finish();
    gsap.to(overlay, { opacity: 0, duration: 0.3 });
    if (isMobile()) gsap.to(dialog, { yPercent: 100, duration: 0.35, ease: "power2.in", onComplete: finish });
    else gsap.to(dialog, { opacity: 0, scale: 0.94, y: 20, duration: 0.28, ease: "power2.in", onComplete: finish });
  };

  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeModal();
    const rel = e.target.closest("[data-related]");
    if (rel) {
      const next = bySlug(rel.dataset.related);
      if (gsap) {
        gsap.to(dialog, { opacity: 0.0, duration: 0.18, onComplete: () => { fillModal(next); gsap.to(dialog, { opacity: 1, duration: 0.3 }); } });
      } else fillModal(next);
    }
  });

  $("#qtyMinus").addEventListener("click", () => {
    qty = Math.max(1, qty - 1);
    qtyValue.textContent = qty;
    $("#qtyMinus").disabled = qty === 1;
  });
  $("#qtyPlus").addEventListener("click", () => {
    const max = current.stock || 20;
    qty = Math.min(max, qty + 1);
    qtyValue.textContent = qty;
    $("#qtyMinus").disabled = false;
    $("#qtyPlus").disabled = qty >= max;
  });
  addBtn.addEventListener("click", () => {
    if (!current || !addToCart(current, qty)) return;
    addBtn.classList.add("is-success");
    if (gsap) gsap.fromTo(addBtn, { scale: 0.94 }, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" });
    setTimeout(() => addBtn.classList.remove("is-success"), 1400);
  });

  // Swipe the sheet down to close on mobile
  (() => {
    let startY = null;
    dialog.addEventListener("touchstart", (e) => {
      startY = dialog.scrollTop <= 0 ? e.touches[0].clientY : null;
    }, { passive: true });
    dialog.addEventListener("touchend", (e) => {
      if (startY === null || !isMobile()) return;
      if (e.changedTouches[0].clientY - startY > 90) closeModal();
      startY = null;
    });
  })();

  /* ---------- Gallery inside the popup ---------- */
  const gallery = (() => {
    const stage = $("#galleryStage");
    const img = $("#galleryImg");
    const thumbs = $("#galleryThumbs");
    const prev = $("#galleryPrev");
    const next = $("#galleryNext");
    const count = $("#galleryCount");
    let images = [];
    let index = 0;

    const show = (i, dir = 0) => {
      if (!images.length) return;
      index = (i + images.length) % images.length;
      const item = images[index];
      unzoom();
      const apply = () => {
        img.src = item.src;
        img.alt = item.alt || "";
        img.style.objectPosition = item.position || "";
      };
      if (gsap && dir !== 0) {
        gsap.to(img, {
          opacity: 0, x: -dir * 40, duration: 0.18, ease: "power2.in",
          onComplete: () => { apply(); gsap.fromTo(img, { opacity: 0, x: dir * 40 }, { opacity: 1, x: 0, duration: 0.35, ease: "power3.out" }); },
        });
      } else {
        apply();
        if (gsap) gsap.fromTo(img, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out", clearProps: "transform" });
      }
      $$(".gallery__thumb", thumbs).forEach((t, n) => {
        t.classList.toggle("is-active", n === index);
        t.setAttribute("aria-selected", String(n === index));
      });
      count.textContent = `${index + 1} / ${images.length}`;
    };

    const load = (list) => {
      images = list;
      thumbs.innerHTML = list.map((im, n) => `
        <button class="gallery__thumb" type="button" role="tab" data-index="${n}" aria-label="Image ${n + 1} of ${list.length}">
          <img src="${esc(im.src)}" alt="" style="${im.position ? `object-position:${esc(im.position)}` : ""}">
        </button>`).join("");
      const many = list.length > 1;
      prev.hidden = next.hidden = thumbs.hidden = count.hidden = !many;
      show(0);
    };

    const unzoom = () => {
      stage.classList.remove("is-zoomed");
      img.style.transformOrigin = "";
    };

    thumbs.addEventListener("click", (e) => {
      const t = e.target.closest(".gallery__thumb");
      if (t) show(Number(t.dataset.index), Number(t.dataset.index) > index ? 1 : -1);
    });
    prev.addEventListener("click", () => show(index - 1, -1));
    next.addEventListener("click", () => show(index + 1, 1));
    $("#galleryFull").addEventListener("click", () => lightbox.open(images, index));

    // Click to zoom (mouse), tap to open full screen (touch), swipe to change
    let downX = null;
    let downType = "mouse";
    stage.addEventListener("pointerdown", (e) => { downX = e.clientX; downType = e.pointerType; });
    stage.addEventListener("pointerup", (e) => {
      if (e.target.closest("button") || downX === null) return;
      const dx = e.clientX - downX;
      downX = null;
      if (Math.abs(dx) > 50 && images.length > 1 && !stage.classList.contains("is-zoomed")) {
        show(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        return;
      }
      if (downType !== "mouse") { lightbox.open(images, index); return; }
      const r = stage.getBoundingClientRect();
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      stage.classList.toggle("is-zoomed");
    });
    stage.addEventListener("mousemove", (e) => {
      if (!stage.classList.contains("is-zoomed")) return;
      const r = stage.getBoundingClientRect();
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    });
    stage.addEventListener("mouseleave", unzoom);
    stage.addEventListener("dblclick", () => lightbox.open(images, index));

    return { load, show, unzoom, step: (d) => images.length > 1 && show(index + d, d) };
  })();

  /* ---------- Full-screen lightbox ---------- */
  const lightbox = (() => {
    const box = $("#lightbox");
    const img = $("#lightboxImg");
    const cap = $("#lightboxCaption");
    const prev = $("#lightboxPrev");
    const next = $("#lightboxNext");
    let images = [];
    let index = 0;
    let opener = null;

    const show = (i, dir = 0) => {
      index = (i + images.length) % images.length;
      const item = images[index];
      const apply = () => { img.src = item.src; img.alt = item.alt || ""; cap.textContent = `${item.alt || ""}  ·  ${index + 1} / ${images.length}`; };
      if (gsap && dir) {
        gsap.to(img, { opacity: 0, x: -dir * 60, duration: 0.18, onComplete: () => { apply(); gsap.fromTo(img, { opacity: 0, x: dir * 60 }, { opacity: 1, x: 0, duration: 0.35, ease: "power3.out" }); } });
      } else apply();
    };
    const open = (list, i) => {
      if (!list.length) return;
      images = list;
      opener = document.activeElement;
      prev.hidden = next.hidden = list.length < 2;
      show(i);
      box.hidden = false;
      if (gsap) {
        gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.3 });
        gsap.fromTo(img, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: "power3.out" });
      }
      $("#lightboxClose").focus();
    };
    const close = () => {
      if (box.hidden) return;
      const done = () => { box.hidden = true; if (opener && opener.focus) opener.focus(); };
      if (gsap) gsap.to(box, { opacity: 0, duration: 0.25, onComplete: done });
      else done();
    };
    prev.addEventListener("click", () => show(index - 1, -1));
    next.addEventListener("click", () => show(index + 1, 1));
    $("#lightboxClose").addEventListener("click", close);
    box.addEventListener("click", (e) => { if (e.target === box || e.target.classList.contains("lightbox__figure")) close(); });
    let sx = null;
    box.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", (e) => {
      if (sx === null || images.length < 2) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      sx = null;
    });
    return { open, close, isOpen: () => !box.hidden, step: (d) => images.length > 1 && show(index + d, d), el: box };
  })();

  /* ---------- Keyboard: Escape, arrows, focus trap ---------- */
  const focusables = (scope) => $$('button:not([disabled]):not([hidden]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])', scope)
    .filter((el) => el.offsetParent !== null);
  document.addEventListener("keydown", (e) => {
    if (lightbox.isOpen()) {
      if (e.key === "Escape") { e.preventDefault(); lightbox.close(); }
      else if (e.key === "ArrowRight") lightbox.step(1);
      else if (e.key === "ArrowLeft") lightbox.step(-1);
      else if (e.key === "Tab") trap(e, lightbox.el);
      return;
    }
    if (!modal.hidden) {
      if (e.key === "Escape") { e.preventDefault(); closeModal(); }
      else if (e.key === "ArrowRight" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) gallery.step(1);
      else if (e.key === "ArrowLeft" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) gallery.step(-1);
      else if (e.key === "Tab") trap(e, dialog);
      return;
    }
    if (e.key === "Escape") setMenu(false);
  });
  function trap(e, scope) {
    const items = focusables(scope);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- Contact form ---------- */
  // Front-end only: connect to a backend or form service to receive messages.
  const form = $("#contactForm");
  const success = $("#formSuccess");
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
    if (!ok && gsap) gsap.fromTo(field, { x: -6 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" });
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
      toast("Please check the highlighted fields", "error");
      return;
    }
    const submit = $('button[type="submit"]', form);
    submit.disabled = true;
    submit.dataset.label = submit.innerHTML;
    submit.innerHTML = "Sending…";
    setTimeout(() => {
      form.reset();
      submit.disabled = false;
      submit.innerHTML = submit.dataset.label;
      success.hidden = false;
      toast("Message sent. We will reply soon.");
      setTimeout(() => { success.hidden = true; }, 5000);
    }, 700);
  });

  /* ---------- Start ---------- */
  $("#year").textContent = new Date().getFullYear();
  loadMenu();
})();

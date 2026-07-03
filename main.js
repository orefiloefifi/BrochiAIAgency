/* =========================================================
   BROCHI — main.js
   Vanilla JS only (no third-party animation libraries) to keep
   the supply-chain / attack-surface as small as possible.
========================================================= */
(() => {
  "use strict";

  /* ---------------------------------------------------------
     CONFIG — edit when you deploy
  --------------------------------------------------------- */
  const CONFIG = {
    CONTACT_EMAIL: "brochiagen@gmail.com",
    PAYPAL_CLIENT_ID: "BAAm46V_jH2XVBpJfqp8qC1AE4P9NWDFR1Q_1TKi9-ETmuGve1YldTWGRkAv6vgxYIIMILAtMDvaIEQMC8",
  };

  /* ---------------------------------------------------------
     Small utilities
  --------------------------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Escape any string before ever inserting into the DOM as text.
  // (We avoid innerHTML for user input entirely, but this is a defensive backstop.)
  const escapeHTML = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));

  /* ---------------------------------------------------------
     Preloader
  --------------------------------------------------------- */
  window.addEventListener("load", () => {
    const pre = $("#preloader");
    setTimeout(() => pre && pre.classList.add("is-hidden"), 500);
  });

  /* ---------------------------------------------------------
     Header scroll state + mobile nav
  --------------------------------------------------------- */
  const header = $("#siteHeader");
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  };
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const navToggle = $("#navToggle");
  const mainNav = $("#mainNav");
  navToggle?.addEventListener("click", () => {
    const open = mainNav.classList.toggle("is-open");
    navToggle.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  });
  $$("[data-nav]").forEach((link) =>
    link.addEventListener("click", () => mainNav.classList.remove("is-open"))
  );

  /* ---------------------------------------------------------
     Lightweight custom smooth-scroll (Lenis-style easing)
     Only engages for in-page anchor links; native scroll-behavior
     handles the rest so we don't hijack the whole page.
  --------------------------------------------------------- */
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const start = window.scrollY;
      const end = target.getBoundingClientRect().top + start - 84;
      const distance = end - start;
      const duration = prefersReducedMotion ? 0 : Math.min(1000, Math.abs(distance) * 0.6 + 300);
      if (duration === 0) { window.scrollTo(0, end); return; }
      let startTime = null;
      const ease = (t) => 1 - Math.pow(1 - t, 3); // cubic ease-out
      const step = (ts) => {
        if (!startTime) startTime = ts;
        const progress = Math.min((ts - startTime) / duration, 1);
        window.scrollTo(0, start + distance * ease(progress));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  });

  /* ---------------------------------------------------------
     Scroll reveal (IntersectionObserver) — staggered
  --------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -60px 0px" }
  );
  $$(".reveal-up").forEach((el) => revealObserver.observe(el));

  // Hero line reveal on load (staggered)
  window.addEventListener("DOMContentLoaded", () => {
    $$(".reveal-line").forEach((el, i) => {
      setTimeout(() => el.classList.add("is-in"), 200 + i * 110);
    });
  });

  /* ---------------------------------------------------------
     Magnetic buttons
  --------------------------------------------------------- */
  if (!prefersReducedMotion && window.matchMedia("(hover:hover)").matches) {
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });
  }

  /* ---------------------------------------------------------
     Cursor glow (desktop only)
  --------------------------------------------------------- */
  const glow = $("#cursorGlow");
  if (glow && window.matchMedia("(hover:hover)").matches) {
    window.addEventListener("mousemove", (e) => {
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
    });
  }

  /* ---------------------------------------------------------
     Tilt effect on cards
  --------------------------------------------------------- */
  if (!prefersReducedMotion && window.matchMedia("(hover:hover)").matches) {
    $$(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------------------------------------------------------
     Hero particle canvas — simple connected-node network
  --------------------------------------------------------- */
  const canvas = $("#particleCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let w, h, particles = [];
    const mouse = { x: null, y: null };
    const COLORS = ["139,92,246", "56,189,248", "243,201,105"];

    const resize = () => {
      w = canvas.width = canvas.offsetWidth * devicePixelRatio;
      h = canvas.height = canvas.offsetHeight * devicePixelRatio;
    };

    const initParticles = () => {
      const count = Math.min(70, Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 18000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4 * devicePixelRatio,
        vy: (Math.random() - 0.5) * 0.4 * devicePixelRatio,
        r: (Math.random() * 1.6 + 0.6) * devicePixelRatio,
        c: COLORS[Math.floor(Math.random() * COLORS.length)],
      }));
    };

    const step = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        if (mouse.x !== null) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 * devicePixelRatio) {
            p.x += dx / dist * 0.6;
            p.y += dy / dist * 0.6;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c},0.8)`;
        ctx.fill();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          const maxDist = 120 * devicePixelRatio;
          if (dist < maxDist) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(139,92,246,${(1 - dist / maxDist) * 0.18})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(step);
    };

    resize(); initParticles();
    window.addEventListener("resize", () => { resize(); initParticles(); });
    window.addEventListener("mousemove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * devicePixelRatio;
      mouse.y = (e.clientY - r.top) * devicePixelRatio;
    });
    window.addEventListener("mouseleave", () => { mouse.x = null; mouse.y = null; });
    requestAnimationFrame(step);
  }

  /* ---------------------------------------------------------
     Forms — lead form + newsletter
     No backend required: submitting opens the visitor's email
     app with a pre-filled message addressed to CONFIG.CONTACT_EMAIL.
     SECURITY NOTES:
     - Honeypot field silently ignores simple bots.
     - All values are URL-encoded before going into the mailto
       link, and the visible form never inserts user input via
       innerHTML — only into escaped mailto parameters or via
       textContent, so there's no injection risk.
  --------------------------------------------------------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function openMailto({ subject, bodyLines }) {
    const body = bodyLines.filter(Boolean).join("\n");
    const url = `mailto:${CONFIG.CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = url;
  }

  function handleFormSubmit({ form, statusEl, honeypotName, buildMessage, successText }) {
    const honeypot = honeypotName ? form.elements[honeypotName] : null;
    if (honeypot && honeypot.value) {
      // Likely a bot — do nothing, but don't reveal that to the script.
      form.reset();
      return;
    }

    const email = form.elements.email?.value.trim() || form.elements.newsletter_email?.value.trim();
    if (email && !EMAIL_RE.test(email)) {
      statusEl.textContent = "Please enter a valid email address.";
      statusEl.className = "form-status is-error";
      return;
    }

    const { subject, bodyLines } = buildMessage(form);
    openMailto({ subject, bodyLines });

    statusEl.textContent = successText;
    statusEl.className = "form-status is-success";
    form.reset();
  }

  const leadForm = $("#leadForm");
  leadForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleFormSubmit({
      form: leadForm,
      statusEl: $("#formStatus"),
      honeypotName: "company_website",
      successText: "Opening your email app with the details filled in — just hit send.",
      buildMessage: (form) => ({
        subject: `New inquiry from ${form.name.value.trim().slice(0, 80)}`,
        bodyLines: [
          `Name: ${form.name.value.trim().slice(0, 80)}`,
          `Email: ${form.email.value.trim().slice(0, 120)}`,
          `Company: ${form.company.value.trim().slice(0, 100)}`,
          `Interested in: ${form.niche.value}`,
          "",
          "Message:",
          form.message.value.trim().slice(0, 1000),
        ],
      }),
    });
  });

  const newsletterForm = $("#newsletterForm");
  newsletterForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleFormSubmit({
      form: newsletterForm,
      statusEl: $("#newsletterStatus"),
      honeypotName: null,
      successText: "Opening your email app — just hit send to subscribe.",
      buildMessage: (form) => ({
        subject: "Subscribe me to The Brochi Brief",
        bodyLines: [`Please subscribe this email to the newsletter: ${form.newsletter_email.value.trim().slice(0, 120)}`],
      }),
    });
  });

  /* ---------------------------------------------------------
     PayPal — subscription-style buttons
     Loads the SDK once, then renders a button per pricing card.
     NOTE: these are wired to real monthly subscription Plan IDs
     created in the PayPal dashboard.
  --------------------------------------------------------- */
  const PAYPAL_PLAN_IDS = {
    starter: "P-0HG67340JN911804YNJDFHBA",
    growth: "P-1UP656826H293321HNJDFJLY",
    enterprise: "P-3SK72895K9161603ANJDFLBY",
  };

  function loadPayPalSDK() {
    return new Promise((resolve, reject) => {
      if (window.paypal) return resolve(window.paypal);
      const script = document.createElement("script");
      script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(CONFIG.PAYPAL_CLIENT_ID)}&vault=true&intent=subscription`;
      script.onload = () => {
        window.paypal ? resolve(window.paypal) : reject(new Error("PayPal SDK loaded but window.paypal is missing."));
      };
      script.onerror = () => reject(new Error("PayPal SDK script failed to load (network blocked, or an ad/tracker blocker intercepted it)."));
      // If neither onload nor onerror fires within 10s (some blockers hang
      // silently instead of erroring), treat it as unavailable.
      setTimeout(() => reject(new Error("PayPal SDK load timed out.")), 10000);
      document.head.appendChild(script);
    });
  }

  function showButtonError(el, message) {
    el.innerHTML = "";
    const fallback = document.createElement("p");
    fallback.className = "form-status is-error";
    fallback.textContent = message;
    el.appendChild(fallback);
  }

  async function renderPayPalButtons() {
    const targets = $$(".paypal-btn");
    if (!targets.length) return;

    let paypal;
    try {
      paypal = await loadPayPalSDK();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("[Brochi] PayPal SDK failed to load:", err.message);
      targets.forEach((el) =>
        showButtonError(el, "PayPal couldn't load (often an ad blocker) — try disabling it, or email us to pay another way.")
      );
      return;
    }

    // Render each button independently so one failure doesn't take the others down.
    targets.forEach((el) => {
      try {
        const plan = el.dataset.plan;
        const planId = PAYPAL_PLAN_IDS[plan];

        paypal
          .Buttons({
            style: { layout: "vertical", color: "gold", shape: "rect", label: "subscribe", height: 44 },
            createSubscription: (data, actions) => actions.subscription.create({ plan_id: planId }),
            onApprove: (data) => {
              const status = document.createElement("p");
              status.className = "form-status is-success";
              status.textContent = "Subscription started — check your email for next steps.";
              el.after(status);
            },
            onError: (err) => {
              // eslint-disable-next-line no-console
              console.error("[Brochi] PayPal button error:", err);
              const status = document.createElement("p");
              status.className = "form-status is-error";
              status.textContent = "Payment could not be completed. Please try again or email us.";
              el.after(status);
            },
          })
          .render(el)
          .catch((err) => {
            // eslint-disable-next-line no-console
            console.error(`[Brochi] PayPal button (${plan}) failed to render:`, err);
            showButtonError(el, "This button couldn't load — try refreshing, or email us to pay another way.");
          });
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("[Brochi] PayPal button setup error:", err);
        showButtonError(el, "This button couldn't load — try refreshing, or email us to pay another way.");
      }
    });
  }
  renderPayPalButtons();

  /* ---------------------------------------------------------
     Footer year
  --------------------------------------------------------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();

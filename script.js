(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const navbar = document.querySelector(".navbar-premium");
  const yearEl = document.getElementById("year");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Navbar scroll effect
  const setNavbarState = () => {
    if (!navbar) return;
    navbar.classList.toggle("navbar-scrolled", window.scrollY > 8);
  };

  setNavbarState();
  window.addEventListener("scroll", setNavbarState, { passive: true });

  // Smooth scrolling for in-page links (and auto close mobile navbar)
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href === "#") return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const navHeight = navbar ? navbar.getBoundingClientRect().height : 0;
      const y = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 10;

      if (prefersReducedMotion) {
        window.scrollTo(0, y);
      } else {
        window.scrollTo({ top: y, behavior: "smooth" });
      }

      // Close the Bootstrap collapse menu on mobile after click
      const menu = document.getElementById("navMenu");
      if (menu && menu.classList.contains("show") && window.bootstrap?.Collapse) {
        const instance = window.bootstrap.Collapse.getOrCreateInstance(menu);
        instance.hide();
      }
    });
  });

  // Counter animation
  const formatNumber = (n) => n.toLocaleString(undefined);

  const animateCounter = (el, toValue) => {
    if (prefersReducedMotion) {
      el.textContent = formatNumber(toValue);
      return;
    }

    const duration = 1200;
    const start = performance.now();
    const fromValue = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(fromValue + (toValue - fromValue) * eased);
      el.textContent = formatNumber(current);

      if (t < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  };

  const counterEls = Array.from(document.querySelectorAll("[data-count]"));

  if (counterEls.length) {
    const run = (el) => {
      if (el.dataset.animated === "true") return;
      const value = Number(el.getAttribute("data-count"));
      if (!Number.isFinite(value)) return;
      el.dataset.animated = "true";
      animateCounter(el, value);
    };

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              run(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );

      counterEls.forEach((el) => io.observe(el));
    } else {
      counterEls.forEach(run);
    }
  }
})();

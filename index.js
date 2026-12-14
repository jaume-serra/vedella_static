document.addEventListener("DOMContentLoaded", () => {
  const nav = document.getElementById("nav");
  const toggle = document.getElementById("nav-toggle");
  const links = document.querySelectorAll("#nav-links a");

  // Fons de la barra en fer scroll
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Menú mòbil
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tanca el menú" : "Obre el menú");
  };
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  links.forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  // Enllaç actiu segons la secció visible
  const sections = [...links]
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) =>
          a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  // Animacions d'entrada
  document.querySelectorAll(".cards, .stats__grid, .gallery").forEach((group) => {
    group.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--d", `${i * 0.08}s`));
  });
  const reveal = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          reveal.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));

  // Any del peu
  document.getElementById("year").textContent = new Date().getFullYear();

  // Formulari de contacte (Formspree)
  const form = document.getElementById("my-form");
  const status = document.getElementById("my-form-status");
  const setStatus = (msg, type) => {
    status.textContent = msg;
    status.className = `form__status ${type ? `is-${type}` : ""}`;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    form.classList.add("is-sending");
    setStatus("Enviant…");
    try {
      const response = await fetch(form.action, {
        method: form.method,
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (response.ok) {
        setStatus("Gràcies! Hem rebut el teu missatge i et respondrem aviat.", "ok");
        form.reset();
      } else {
        const data = await response.json().catch(() => ({}));
        const msg = Array.isArray(data.errors)
          ? data.errors.map((e) => e.message).join(", ")
          : "Hi ha hagut un error en enviar el missatge. Torna-ho a provar.";
        setStatus(msg, "error");
      }
    } catch {
      setStatus("Hi ha hagut un error en enviar el missatge. Torna-ho a provar.", "error");
    } finally {
      form.classList.remove("is-sending");
    }
  });
});

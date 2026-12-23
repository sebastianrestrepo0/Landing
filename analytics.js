// Google Analytics 4 con permiso previo. Nada se carga ni se envía hasta que la persona acepta.
// Para activarlo: pegar el ID de medición (Administrar > Flujos de datos), por ejemplo "G-AB12CD34EF", y correr node build.mjs.
// Nunca enviar aquí nombre, correo, teléfono ni el mensaje del formulario.
(() => {
  const GA_ID = "";

  const KEY = "flag-cookies";
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);
  if (!GA_ID && !local) return; // sin ID no hay cookies, así que tampoco hay aviso
  document.documentElement.classList.add("ck-on");

  let choice = null, loaded = false, box = null;
  try { choice = localStorage.getItem(KEY); } catch {}

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function load() {
    if (loaded) return;
    loaded = true;
    if (!GA_ID) return;
    window["ga-disable-" + GA_ID] = false;
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    gtag("js", new Date());
    gtag("config", GA_ID, { allow_google_signals: false });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.append(s);
  }

  function clear() {
    if (GA_ID) window["ga-disable-" + GA_ID] = true;
    loaded = false;
    const parts = location.hostname.split(".");
    for (const c of document.cookie.split("; ")) {
      const name = c.split("=")[0];
      if (!name.startsWith("_ga")) continue;
      document.cookie = name + "=; Max-Age=0; path=/";
      parts.forEach((_, i) => { document.cookie = name + "=; Max-Age=0; path=/; domain=." + parts.slice(i).join("."); });
    }
  }

  window.flagTrack = (event, data) => {
    if (choice !== "si") return;
    if (local) console.debug("[medición]", event, data || {});
    if (GA_ID) gtag("event", event, data || {});
  };

  function decide(value) {
    choice = value;
    try { localStorage.setItem(KEY, value); } catch {}
    value === "si" ? load() : clear();
    box.remove();
    box = null;
  }

  function ask(focus) {
    if (!box) {
      box = document.createElement("section");
      box.className = "ck";
      box.tabIndex = -1;
      box.setAttribute("aria-label", "Aviso de cookies");
      box.innerHTML = `
        <p><strong>¿Nos permite medir el uso del sitio?</strong> Con su permiso usamos cookies de Google Analytics para saber qué secciones sirven y mejorarlas.</p>
        <details><summary>Qué se guarda</summary><p>Las cookies <b>_ga</b> y <b>_ga_…</b>, por un máximo de dos años: páginas vistas, tiempo en cada sección, botones usados, tipo de dispositivo y ciudad aproximada. No enviamos a Google lo que escriba en los formularios ni usamos cookies de publicidad. Puede cambiar de opinión en «Preferencias de cookies», al final de la página.</p></details>
        <div class="ck-btns"><button type="button" class="btn btn-secondary" data-ck="no">Rechazar</button><button type="button" class="btn btn-secondary" data-ck="si">Aceptar</button></div>`;
      box.addEventListener("click", e => { const b = e.target.closest("[data-ck]"); if (b) decide(b.dataset.ck); });
      document.body.append(box);
    }
    if (focus) box.focus();
  }

  if (choice === "si") load();
  else if (choice !== "no") ask();

  document.addEventListener("click", e => {
    if (e.target.closest("[data-cookies]")) return ask(true);
    const a = e.target.closest("a[href]");
    if (!a) return;
    if (a.protocol === "tel:") flagTrack("contact_click", { medio: "telefono" });
    if (a.protocol === "mailto:") flagTrack("contact_click", { medio: "correo" });
  });
  document.addEventListener("toggle", e => {
    if (e.target.matches?.(".faq-item[open]")) flagTrack("faq_open", { pregunta: e.target.querySelector("summary").textContent });
  }, true);
  document.addEventListener("submit", e => { if (e.target.id === "careers-form") flagTrack("careers_mail", {}); });

  // Hasta qué sección llega cada visita: una vez por sección, al cruzar la mitad de la pantalla.
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || choice !== "si") return;
    io.unobserve(e.target);
    flagTrack("section_view", { seccion: e.target.id });
  }), { rootMargin: "-50% 0px" });

  // Cuánto se queda en cada sección: cuenta la que cruza la mitad de la pantalla, solo con la pestaña a la vista.
  // Desde 2 s (menos es ir de paso) y hasta 180 s por parada (más suele ser una pantalla abandonada).
  let here = "", since = 0;
  function stay(id) {
    const s = Math.min(180, Math.round((performance.now() - since) / 1000));
    if (here && s >= 2) flagTrack("section_time", { seccion: here, segundos: s });
    here = id;
    since = performance.now();
  }
  let mid = "";
  const time = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) mid = e.target.id; else if (mid === e.target.id) mid = ""; });
    if (mid !== here && !document.hidden) stay(mid);
  }, { rootMargin: "-50% 0px" });
  document.addEventListener("visibilitychange", () => stay(document.hidden ? "" : mid));

  document.querySelectorAll("section[id]").forEach(s => { io.observe(s); time.observe(s); });
})();

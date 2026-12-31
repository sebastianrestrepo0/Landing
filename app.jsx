// Fuente de la página. Después de cambiarla: node build.mjs (genera app.js y el HTML de index.html).
const { useState, useEffect, useRef } = React;

const CONTACT_WEBHOOK_URL = "contacto.php";
const DATA_POLICY = "https://flagsoluciones.com/wp-content/uploads/2016/11/AUTORIZACIO%CC%81N-PARA-EL-TRATAMIENTO-DE-DATOS-PERSONALES.pdf";

// Medición: analytics.js solo envía algo si la persona aceptó las cookies.
const track = (evento, datos) => window.flagTrack && window.flagTrack(evento, datos);
const openContact = (boton, sol, producto) => {
  track("cta_click", { boton, opcion: producto || sol || "" });
  window.openContactModal && window.openContactModal(boton, sol, producto && "Me interesa " + producto + ".");
};

// ======== ICONS ========
const I = {
  arrow:    p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>,
  chevronDown: p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m6 9 6 6 6-6"/></svg>,
  menu:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...p}><path d="M4 7h16M4 12h16M4 17h16"/></svg>,
  close:    p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...p}><path d="M18 6 6 18M6 6l12 12"/></svg>,
  check:    p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M20 6 9 17l-5-5"/></svg>,
  shield:   p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></svg>,
  chart:    p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 3v18h18"/><path d="m7 14 4-4 4 4 5-5"/></svg>,
  cloud:    p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 0 1 0 9Z"/></svg>,
  users:    p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  layers:   p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m12 2 10 6.5-10 6.5L2 8.5z"/><path d="m2 14.5 10 6.5 10-6.5"/><path d="m2 11.5 10 6.5 10-6.5"/></svg>,
  pen:      p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>,
  rocket:   p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>,
  flag:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 22V4M5 4c4-3 9 3 14 0v11c-5 3-10-3-14 0"/></svg>,
  server:   p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><path d="M6 7h.01M6 17h.01M10 7h4M10 17h4"/></svg>,
  cube:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5M12 22V12"/></svg>,
  swap:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m16 3 4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/></svg>,
  test:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4"/></svg>,
  data:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/></svg>,
  flow:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/></svg>,
  link:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>,
  replay:   p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5"/></svg>,
  grow:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 22V12"/><path d="M5 12a7 7 0 0 1 7-7 7 7 0 0 1 7 7"/><path d="m9 9 3-3 3 3"/></svg>,
  bolt:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>,
  cpu:      p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2"/></svg>,
  map:      p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  clock:    p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>,
  star:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.123 2.123 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg>,
  mail:     p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>,
  phone:    p => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.33 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
  linkedin: p => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 1 1 8.3 6.5a1.78 1.78 0 0 1-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0 0 13 14.19V19h-3v-9h2.9v1.3a3.11 3.11 0 0 1 2.7-1.4c1.55 0 3.36.86 3.36 3.66z"/></svg>,
  fb:       p => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99A10 10 0 0 0 22 12z"/></svg>,
};

// ======== SCROLL PROGRESS ========
function ScrollProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const fn = () => {
      const el = document.documentElement;
      setPct(Math.round((el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100));
    };
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return <div className="scroll-progress" style={{ width: pct + "%" }} aria-hidden="true"/>;
}

// ======== BACK TO TOP ========
function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const fn = () => setShow(window.scrollY > 500);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <button className={"btt " + (show ? "show" : "")} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Volver arriba">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>
    </button>
  );
}

// ======== HOOKS ========
// Espera corta antes de abrir con el mouse: pasar por encima no cambia nada.
function useIntent(set) {
  const t = useRef(0);
  const leave = () => clearTimeout(t.current);
  return [(v, ms = 120) => { leave(); t.current = setTimeout(() => set(v), ms); }, leave];
}

// Un recorrido corre una sola vez, al verse. Después manda la persona. Sin movimiento o sin JavaScript se ve terminado.
const quiet = () => window.matchMedia("(prefers-reduced-motion:reduce)").matches;
function useTour(last, ms, ref) {
  const [at, setAt] = useState(last);
  const t = useRef(0);
  const stop = () => clearInterval(t.current);
  const go = i => { stop(); setAt(i); };
  const play = () => {
    stop();
    if (quiet()) return setAt(last);
    let n = 0;
    setAt(0);
    t.current = setInterval(() => { setAt(++n); if (n === last) stop(); }, ms);
  };
  useEffect(() => {
    if (quiet()) return;
    setAt(-1);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); t.current = setTimeout(play, 500); } }, { threshold: .6 });
    io.observe(ref.current);
    return () => { io.disconnect(); stop(); };
  }, []);
  return [at, go, play];
}

// Ventanas: el foco entra, no se sale con Tab y vuelve a quien la abrió.
function useDialog(open, onClose) {
  const box = useRef(null), close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    const key = e => {
      if (e.key === "Escape") close.current();
      if (e.key !== "Tab") return;
      const f = [...box.current.querySelectorAll("a[href],button:not(:disabled),input,select,textarea")].filter(x => x.offsetParent);
      const first = f[0], last = f[f.length-1], now = document.activeElement;
      if (e.shiftKey ? now === first || now === box.current : now === last) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    box.current.focus({preventScroll:true});
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
      if (prev) prev.focus({preventScroll:true});
    };
  }, [open]);
  return box;
}


// ======== HEADER ========
function Header({ menuOpen, setMenuOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("inicio");
  useEffect(() => {
    const sections = ["inicio","proyectos","soluciones","servicios","productos","clientes","nosotros","contacto"];
    const fn = () => {
      setScrolled(window.scrollY > 20);
      const cur = sections.find(id => {
        const el = document.getElementById(id);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top <= 90 && r.bottom > 90;
      });
      if (cur) setActive(cur);
    };
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  const nav = [["Proyectos","proyectos"],["Soluciones","soluciones"],["Servicios","servicios"],["Productos","productos"],["Clientes","clientes"],["Nosotros","nosotros"],["Contacto","contacto"]];
  return (
    <header className={"header " + (scrolled ? "scrolled" : "")}>
      <div className="wrap hdr">
        <a href="#inicio" className="hdr-logo"><img src="assets/flag-logo.png" alt="Flag Soluciones"/></a>
        <nav className="hdr-nav">
          {nav.map(([l,h]) => <a key={l} href={"#"+h} className={active===h?"on":""}>{l}</a>)}
        </nav>
        <div className="hdr-cta">
          <a href="#contacto" className="btn btn-primary btn-sm" onClick={e=>{e.preventDefault();openContact("encabezado")}}>
            Solicitar asesoría SAP <I.arrow style={{width:14,height:14}} className="arr"/>
          </a>
          <button className="ham" onClick={() => setMenuOpen(true)} aria-label="Menú"><I.menu/></button>
        </div>
      </div>
    </header>
  );
}

// ======== MOBILE MENU ========
function MobileMenu({ open, onClose }) {
  const nav = ["Proyectos","Soluciones","Servicios","Productos","Clientes","Nosotros","Contacto"];
  return (
    <React.Fragment>
      <div className={"mmenu-backdrop " + (open ? "open" : "")} onClick={onClose}></div>
      <div className={"mmenu " + (open ? "open" : "")}>
        <div className="mmenu-head">
          <img src="assets/flag-logo.png" alt="Flag Soluciones"/>
          <button onClick={onClose} aria-label="Cerrar menú" style={{color:"#fff"}}><I.close style={{width:20,height:20}}/></button>
        </div>
        <nav>{nav.map(n => <a key={n} href={"#"+n.toLowerCase()} onClick={onClose}>{n}</a>)}</nav>
        <div className="mmenu-cta">
          <a href="#contacto" className="btn btn-primary" style={{justifyContent:"center"}} onClick={e=>{e.preventDefault();onClose();openContact("menu-movil")}}>Solicitar asesoría SAP</a>
          <a href="#proyectos" className="btn btn-outline-light" style={{justifyContent:"center"}} onClick={onClose}>Ver proyectos SAP</a>
        </div>
      </div>
    </React.Fragment>
  );
}

// ======== HERO ========
// El tablero del inicio usa lo que ya dice Soluciones. La altura solo dibuja la subida: no es una cifra.
const HERO_TILES = { grow:["GROW","S/4HANA"], rise:["RISE","A la nube"], btp:["BTP","Integración"], ana:["SAC","Analítica"] };
const HERO_UP = [32, 46, 60, 74, 88];
const HERO_LINE = "M0,73 C5,73 4,68 10,68 " + HERO_UP.slice(1).map((h,i) => `C${20+i*20},${100-HERO_UP[i]} ${20+i*20},${100-h} ${30+i*20},${100-h}`).join(" ") + " C95,12 95,7 100,7";
const HERO_LINKS = [
  ["proyectos", "blue",   <I.bolt/>,   "Proyectos SAP",     "Con un solo equipo"],
  ["servicios", "green",  <I.check/>,  "Soporte SAP",       "Niveles I y II"],
  ["productos", "orange", <I.shield/>, "Productos FLAG",    "Seguridad y datos"],
  ["clientes",  "cyan",   <I.users/>,  "Clientes", "De varios sectores"],
];

function EcoPanel() {
  const [sol, setSol] = useState(0);
  const root = useRef(null), bars = useRef(null);
  const [step, see, play] = useTour(4, 560, root);
  const choose = i => { if (i !== sol) { setSol(i); play(); } };
  const [enter, leave] = useIntent(choose);
  const keys = e => {
    const d = { ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const i = (now + d + 5) % 5;
    see(i);
    bars.current.children[i].focus();
  };
  const light = e => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", e.clientX - r.left + "px");
    e.currentTarget.style.setProperty("--my", e.clientY - r.top + "px");
  };
  const s = ACC_DATA[sol], now = Math.max(step, 0);
  return (
    <div className="hv-main" ref={root} onPointerMove={light}>
      <div className="hv-head">
        <div className="hv-icon" key={s.id}>{s.ico}</div>
        <div className="hv-name">
          <div className="hv-title">{s.label}</div>
          <div className="hv-sub">Lo que implementamos</div>
        </div>
        <a href="#soluciones" className="hv-more" aria-label={"Ver " + s.label} onClick={() => { track("cta_click", { boton:"inicio-tablero", opcion:s.label }); window.dispatchEvent(new CustomEvent("flag-solucion", { detail:s.id })); }}>
          <span>Ver<em> solución</em></span> <I.arrow className="arr"/>
        </a>
      </div>
      <div className="hv-chart" style={{"--x":step < 0 ? 0 : step === 4 ? 100 : 10 + step*20,"--dx":10 + now*20,"--dy":100 - HERO_UP[now]}}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={HERO_LINE}/></svg>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="hv-line">
          <defs><linearGradient id="hvArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#74D1EA" stopOpacity=".34"/><stop offset="1" stopColor="#74D1EA" stopOpacity="0"/></linearGradient></defs>
          <path d={HERO_LINE + " L100,100 L0,100 Z"} className="hv-area"/><path d={HERO_LINE}/>
        </svg>
        <div className="hv-bars" ref={bars} role="group" aria-label={"Qué incluye " + s.label} onKeyDown={keys}>
          {s.impl.map((t,i) => (
            <button type="button" key={i} className={i < step ? "done" : i === step ? "on" : ""} aria-label={(i+1) + " de 5: " + t} aria-pressed={i === now} tabIndex={i === now ? 0 : -1}
              onMouseEnter={() => see(i)} onClick={() => see(i)}><i style={{height:HERO_UP[i] + "%"}}></i></button>
          ))}
        </div>
        <span className={"hv-dot " + (step < 0 ? "off" : "")} aria-hidden="true"></span>
      </div>
      <p className="hv-now"><b>{now+1} de 5</b><span key={s.id + now}>{s.impl[now]}</span></p>
      <div className="hv-stats" role="group" aria-label="Soluciones SAP" style={{"--i":sol,"--col":sol%2,"--row":sol>>1}}>
        <span className="hv-pick" aria-hidden="true"></span>
        {ACC_DATA.map((a,i) => (
          <button type="button" key={a.id} className="hv-stat" aria-pressed={i === sol} onMouseEnter={() => enter(i)} onMouseLeave={leave}
            onClick={() => { leave(); track("select_solution", { solucion:a.id }); i === sol ? play() : choose(i); }}>
            <b>{HERO_TILES[a.id][0]}</b><small>{HERO_TILES[a.id][1]}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section id="inicio" className="hero">
      <div className="hero-grid-bg"></div>
      <div className="wrap">
        <div className="hero-wrap">
          <div className="hero-copy hero-animated">
            <div className="hero-badge"><span className="hero-badge-dot"></span>SAP Silver Partner · Colombia y Paraguay</div>
            <h1>Evolucione su ecosistema SAP con un <span className="gradient-text">partner experto</span></h1>
            <p className="hero-sub">Implementamos, migramos y optimizamos su sistema SAP con un solo equipo, del diseño a la salida en vivo. Después seguimos a su lado con el soporte de la operación.</p>
            <div className="hero-cta">
              <button className="btn btn-primary" onClick={() => openContact("inicio")}>
                Solicitar asesoría SAP <I.arrow style={{width:14,height:14}} className="arr"/>
              </button>
              <a href="#proyectos" className="btn btn-secondary">Ver proyectos SAP</a>
            </div>
            <div className="hero-trust">
              <span className="trust-chip"><I.star style={{width:14,height:14}}/> 30 años de experiencia</span>
              <span className="trust-chip"><I.clock style={{width:14,height:14}}/> Proyectos · Migraciones · Soporte</span>
            </div>
          </div>

          <div className="hero-visual reveal" style={{transitionDelay:".15s"}}>
            <EcoPanel/>
            {HERO_LINKS.map(([id,color,ico,title,text]) => (
              <a key={id} href={"#"+id} className="hv-float" onClick={() => track("cta_click", { boton:"inicio-tarjeta", opcion:title })}>
                <span className={"hv-float-ico " + color}>{ico}</span>
                <span><b>{title}</b><small>{text}</small></span>
                <I.arrow className="arr"/>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ======== PROYECTOS ========
const PROJECTS = [
  { t:"Upgrade",        ico:<I.grow/>,  d:"Actualización de versión de su sistema SAP." },
  { t:"Rollout",        ico:<I.map/>,   d:"Extensión de su modelo SAP a nuevas sedes, sociedades o países." },
  { t:"Optimizaciones", ico:<I.chart/>, d:"Ajustes sobre lo que ya tiene en SAP para aprovecharlo mejor." },
];

// Lo que incluye cada etapa sale de la metodología (PHASES).
const STAGES = [
  ["Diseño",         <I.pen/>,    0,  42, "Alcance, plan, roles y modelo de negocio.",            [<I.flag/>, <I.users/>, <I.layers/>]],
  ["Implementación", <I.cpu/>,    30, 50, "Parametrización, pruebas y roles.",                    [<I.cpu/>, <I.test/>, <I.shield/>]],
  ["Salida en vivo", <I.rocket/>, 70, 30, "Plan de cutover, capacitación y soporte a productivo.", [<I.users/>, <I.clock/>]],
];
const MOVES = [
  ["Su SAP actual", <I.server/>, "Datos, procesos, roles e integraciones de hoy."],
  ["Pruebas",       <I.test/>,   "Cada pieza se prueba antes del cambio."],
  ["Cutover",       <I.swap/>,   "El cambio sigue un plan de cutover."],
  ["SAP S/4HANA",   <I.cube/>,   "Las mismas piezas, ya en el nuevo sistema."],
];
const PIECES = [<I.data/>, <I.flow/>, <I.users/>, <I.link/>];

const StageNow = ({ s, text, play }) => (
  <div className="pv-now">
    <span className="pv-ico" key={s[0]}>{s[1]}</span>
    <p key={s[0] + "t"}><b>{s[0]}</b>{text}</p>
    <button type="button" className="pv-play" onClick={play} aria-label="Repetir el recorrido"><I.replay/></button>
  </div>
);

function BuildTour() {
  const root = useRef(null);
  const [at, go, play] = useTour(2, 1100, root);
  const [enter, leave] = useIntent(go);
  const now = Math.max(at, 0);
  return (
    <div className="pv" ref={root}>
      <div className="pv-stage pv-gantt" role="group" aria-label="Etapas de una implementación" onMouseLeave={leave}>
        {STAGES.map(([t,ico,x,w,d,tasks],i) => (
          <button type="button" key={t} className={"pv-row " + (at === i ? "on" : at > i ? "done" : "")} aria-pressed={now === i} aria-label={t + ": " + d}
            onMouseEnter={() => enter(i)} onClick={() => { leave(); go(i); }}>
            <span className="pv-ico">{ico}</span><span className="pv-name">{t}</span>
            <span className="pv-track"><i style={{left:x+"%",width:w+"%"}}>{tasks.map((k,j) => <em key={j}>{k}</em>)}</i></span>
          </button>
        ))}
      </div>
      <StageNow s={STAGES[now]} text={STAGES[now][4]} play={play}/>
    </div>
  );
}

function MoveTour() {
  const root = useRef(null);
  const [at, go, play] = useTour(3, 1100, root);
  const [enter, leave] = useIntent(go);
  const now = Math.max(at, 0);
  return (
    <div className="pv" ref={root}>
      <div className={"pv-stage mg at" + now} role="group" aria-label="Recorrido de una migración" onMouseLeave={leave}>
        <span className="mg-line" aria-hidden="true"><i></i></span>
        {MOVES.map(([t,ico,d],i) => (
          <button type="button" key={t} className={(i%3 ? "mg-gate g" : "mg-node n") + i + (now === i ? " on" : now > i ? " done" : "")} aria-pressed={now === i} aria-label={t + ": " + d}
            onMouseEnter={() => enter(i)} onClick={() => { leave(); go(i); }}>
            <span>{ico}</span><b>{t}</b>
          </button>
        ))}
        {PIECES.map((p,i) => <span key={i} className="mg-piece" style={{"--i":i,"--px":i%2,"--py":i>>1}} aria-hidden="true">{p}</span>)}
        <span className="mg-ok" aria-hidden="true"><I.check/></span>
      </div>
      <StageNow s={MOVES[now]} text={MOVES[now][2]} play={play}/>
    </div>
  );
}

function Projects() {
  return (
    <section id="proyectos" className="section proj">
      <div className="wrap">
        <div className="proj-head reveal">
          <div className="eyebrow"><span className="eyebrow-dot"></span>Proyectos y consultoría SAP</div>
          <h2>Del diseño a la salida en vivo, con un solo equipo</h2>
          <p>Implementamos, optimizamos y potencializamos su sistema SAP para convertir tecnología en ventaja competitiva.</p>
        </div>
        <div className="proj-main">
          <article className="proj-big reveal">
            <svg className="proj-iso" viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M8 44l24 12 24-12" opacity=".55"/><path d="M8 32l24 12 24-12"/><path d="M32 8l24 12-24 12L8 20z" fill="#74D1EA" stroke="#74D1EA"/></svg>
            <h3>Implementaciones</h3>
            <p>Proyectos SAP nuevos, con metodología por fases y roadmap definido.</p>
            <BuildTour/>
          </article>
          <article className="proj-big alt reveal" style={{transitionDelay:".08s"}}>
            <svg className="proj-iso" viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><rect x="2" y="14" width="36" height="36" rx="10" strokeDasharray="5 5"/><rect x="27" y="14" width="36" height="36" rx="10" fill="#74D1EA" stroke="#74D1EA"/><path d="M11 32h12"/><path d="M35 32h19m-7-7 7 7-7 7" stroke="#071B4D"/></svg>
            <h3>Migraciones</h3>
            <p>El paso de su sistema SAP actual a SAP S/4HANA, con pruebas y plan de cutover.</p>
            <MoveTour/>
          </article>
        </div>
        <div className="proj-more">
          {PROJECTS.map((p,i) => (
            <article key={p.t} className="proj-small reveal" style={{transitionDelay:(i*.06)+"s"}}>
              <span className="proj-ico">{p.ico}</span>
              <div><h3>{p.t}</h3><p>{p.d}</p></div>
            </article>
          ))}
        </div>
        <div className="proj-foot reveal">
          <p><I.users/><span><b>Consultores senior</b> para configuraciones, pruebas y especificaciones.</span></p>
          <p><I.check/><span><b>Acompañamiento a la salida en vivo</b>, con soporte a productivo y formación a usuarios y líderes funcionales.</span></p>
          <button className="btn btn-primary" onClick={() => openContact("proyectos","Proyectos y consultoría SAP")}>
            Hablar de mi proyecto <I.arrow style={{width:14,height:14}} className="arr"/>
          </button>
        </div>
      </div>
    </section>
  );
}

// ======== SILVER PARTNER ========
function SilverPartner() {
  return (
    <section id="partner" className="silver">
      <div className="wrap">
        <div className="silver-inner reveal">
          <div className="silver-badge">
            <div className="silver-seal">
              <img src="assets/sap-silverpartner-logo.png" alt="SAP Silver Partner"/>
            </div>
          </div>
          <div>
            <div className="eyebrow" style={{marginBottom:16}}><span className="eyebrow-dot"></span>Partner certificado</div>
            <h2>SAP Silver Partner</h2>
            <p style={{marginTop:12}}>Como partner SAP, acompañamos a las organizaciones en la adopción, implementación, soporte y evolución de soluciones del ecosistema SAP, con enfoque en continuidad operativa, buenas prácticas y generación de valor para el negocio. Nuestra condición de partner nos permite acceder a los recursos, herramientas y actualizaciones del ecosistema SAP para trasladar ese valor a nuestros clientes.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ======== SOLUTIONS ACCORDION ========
const ACC_DATA = [
  {
    id:"grow", label:"GROW with SAP", num:"01",
    tag:"ERP Cloud ágil",
    desc:"Implementación de SAP S/4HANA Cloud con inteligencia artificial integrada para empresas que buscan modernizar operaciones, acelerar la adopción y tomar mejores decisiones desde el primer día.",
    impl:["Análisis y mapeo de procesos","Configuración SAP S/4HANA","Migración y depuración de datos","Pruebas integrales y puesta en marcha","Capacitación y adopción"],
    supp:["Soporte funcional post-go live","Resolución de incidentes","Mejoras y optimizaciones","Actualizaciones de versión"],
    kpis:[{v:"S/4HANA",l:"Plataforma"},{v:"Cloud",l:"Despliegue"},{v:"IA",l:"Integrada"}],
    ico: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22V12"/><path d="M5 12a7 7 0 0 1 7-7 7 7 0 0 1 7 7"/><path d="m9 9 3-3 3 3"/></svg>
  },
  {
    id:"rise", label:"RISE with SAP", num:"02",
    tag:"Transformación integral",
    desc:"Oferta completa para la transformación digital: ERP inteligente en la nube, procesos del sector y plataforma tecnológica SAP como servicio.",
    impl:["Arquitectura cloud y roadmap","SAP S/4HANA Cloud","Integración con sistemas actuales","Gestión del cambio organizacional","Gobierno y KPIs del proyecto"],
    supp:["Soporte funcional y técnico","Monitoreo de procesos críticos","Gestión de niveles de servicio","Evolución y extensiones"],
    kpis:[{v:"ERP",l:"Inteligente"},{v:"BTP",l:"Incluido"},{v:"Cloud",l:"Nativo"}],
    ico: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 0 1 0 9Z"/></svg>
  },
  {
    id:"btp", label:"SAP BTP", num:"03",
    tag:"Integración y extensión",
    desc:"Business Technology Platform: capa de integración, extensión y datos para conectar sistemas, construir soluciones personalizadas y explotar IA a escala.",
    impl:["Arquitectura de integración","Desarrollo de extensiones y apps","Configuración APIs e iPaaS","Gobierno y seguridad de datos","Conexión sistemas no-SAP"],
    supp:["Administración de plataforma","Soporte a integraciones críticas","Monitoreo de flujos","Desarrollo de nuevas extensiones"],
    kpis:[{v:"iPaaS",l:"Integración"},{v:"Low-code",l:"Desarrollo"},{v:"API",l:"Conectividad"}],
    ico: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 2 10 6.5-10 6.5L2 8.5z"/><path d="m2 14.5 10 6.5 10-6.5"/></svg>
  },
  {
    id:"ana", label:"Analítica SAP", num:"04",
    tag:"Datos al servicio del negocio",
    desc:"Integración, transformación y consolidación de datos para poner información confiable y oportuna al servicio de decisiones estratégicas.",
    impl:["Diseño de modelos de datos","SAP BW/4HANA","SAP Analytics Cloud","Power BI integrado con SAP","Gobierno y calidad de datos"],
    supp:["Mantenimiento modelos BW","Nuevos reportes e informes","Soporte usuarios analíticos","Evolución de dashboards"],
    kpis:[{v:"SAC",l:"Plataforma"},{v:"BW/4",l:"Data layer"},{v:"Real-time",l:"Datos"}],
    ico: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m7 14 4-4 4 4 5-5"/></svg>
  },
];

function Solutions() {
  const [active, setActive] = useState("grow");
  const [enter, leave] = useIntent(setActive);
  useEffect(() => { // el tablero del inicio trae la solución elegida
    const f = e => setActive(e.detail);
    window.addEventListener("flag-solucion", f);
    return () => window.removeEventListener("flag-solucion", f);
  }, []);
  const narrow = () => window.matchMedia("(max-width:860px)").matches;
  const pick = (id, el) => {
    leave();
    track("select_solution", { solucion: id });
    if (!narrow()) return setActive(id);
    setActive(active===id ? null : id);
    setTimeout(() => el.scrollIntoView({block:"nearest",behavior:"smooth"}), 380); // al terminar de plegarse la anterior
  };
  return (
    <section id="soluciones" className="sol-section">
      <div className="wrap">
        <div className="sol-section-head reveal">
          <div className="eyebrow"><span className="eyebrow-dot"></span>Soluciones SAP</div>
          <h2 style={{fontSize:"clamp(28px,3.4vw,44px)",marginTop:16,marginBottom:14,color:"var(--navy)"}}>
            Soluciones SAP para modernizar, integrar y escalar su operación
          </h2>
          <p style={{fontSize:17,color:"var(--slate)",lineHeight:1.55,maxWidth:640,margin:"0 auto"}}>
            Acompañamos la implementación y soporte de soluciones SAP cloud, plataformas de integración y analítica empresarial.
          </p>
        </div>
        <div className="sol-accordion reveal" style={{transitionDelay:".1s"}}>
          {ACC_DATA.map(s => (
            <div
              key={s.id}
              className={"sol-acc-card " + (active===s.id?"on":"")}
              onMouseEnter={() => { if (!narrow()) enter(s.id); }}
              onMouseLeave={leave}
            >
              <button type="button" className="sol-acc-collapsed" aria-expanded={active===s.id} aria-controls={"sol-"+s.id}
                onClick={e => pick(s.id, e.currentTarget)}>
                <span className="sol-acc-num">{s.num}</span>
                <span className="sol-acc-ico">{s.ico}</span>
                <span className="sol-acc-vtext">{s.label}</span>
              </button>
              <div className="sol-acc-clip" id={"sol-"+s.id}><div className="sol-acc-content">
                <span className="sol-acc-tag"><span className="sol-acc-tag-dot"></span>{s.tag}</span>
                <div className="sol-acc-h">{s.label}</div>
                <div className="sol-acc-desc">{s.desc}</div>
                <div className="sol-acc-lists">
                  <div className="sol-acc-list">
                    <div className="sol-acc-list-h">Implementación</div>
                    <ul>{s.impl.map(i => <li key={i}>{i}</li>)}</ul>
                  </div>
                  <div className="sol-acc-list">
                    <div className="sol-acc-list-h">Soporte</div>
                    <ul>{s.supp.map(i => <li key={i}>{i}</li>)}</ul>
                  </div>
                </div>
                <div className="sol-acc-footer">
                  <div className="sol-acc-kpis">
                    {s.kpis.map(k => (
                      <div key={k.l} className="sol-acc-kpi">
                        <div className="sol-acc-kpi-v">{k.v}</div>
                        <div className="sol-acc-kpi-l">{k.l}</div>
                      </div>
                    ))}
                  </div>
                  <button className="btn btn-dark"
                    onClick={() => openContact("soluciones",s.label)}>
                    Solicitar asesoría <I.arrow style={{width:13,height:13}} className="arr"/>
                  </button>
                </div>
              </div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ======== SERVICES ========
const SERVICE_LINES = [
  { ico:<I.map style={{width:18,height:18}}/>, t:"Asesoría Estratégica", d:"Evaluamos su estado actual para diseñar la hoja de ruta hacia la digitalización de su negocio." },
  { ico:<I.cpu style={{width:18,height:18}}/>, t:"Implementación Precisa", d:"Desplegamos e integramos sus sistemas asegurando la continuidad de la operación." },
  { ico:<I.grow style={{width:18,height:18}}/>, t:"Optimización Continua", d:"Evaluamos sus sistemas activos para corregir ineficiencias y maximizar el rendimiento." },
  { ico:<I.clock style={{width:18,height:18}}/>, t:"Soporte Especializado", d:"Garantizamos soporte técnico continuo y resolución de incidentes." },
];

const SVCS = [
  { ico:<I.bolt style={{width:22,height:22}}/>, cls:"svc-ico-1", t:"Proyectos y consultoría SAP", stages:[0, 1], opt:"Proyectos y consultoría SAP",
    s:"Implementaciones, migraciones, upgrade, rollout y optimizaciones, con un solo equipo.",
    d:"Implementaciones, migraciones, upgrade, rollout y optimizaciones, con un solo equipo del diseño a la salida en vivo.",
    pts:[["Metodología por fases","Trabajamos con marcos estándar como SAP Activate y un roadmap definido, para mitigar riesgos técnicos y operativos."],
         ["Gestión del cambio","Preparamos, capacitamos y acompañamos a su equipo para acelerar la adopción de la nueva plataforma."],
         ["Enfoque en el negocio","Diseñamos la solución a partir de sus objetivos y de los procesos que necesita mejorar."]] },
  { ico:<I.shield style={{width:22,height:22}}/>, cls:"svc-ico-5", t:"Seguridad SAP y Control de Accesos", stages:[0, 2], opt:"Seguridad SAP",
    s:"Evaluamos, diseñamos y optimizamos la matriz de accesos de su ERP.",
    d:"Protegemos el activo más valioso de su empresa: los datos. Evaluamos, diseñamos y optimizamos la matriz de accesos de su ERP para garantizar un entorno seguro, controlado y listo para superar cualquier auditoría.",
    pts:[["Roles y Autorizaciones","Diseñamos perfiles de usuario precisos (quién puede ver, editar o aprobar), asegurando que cada colaborador tenga acceso estrictamente a lo que necesita para su función."],
         ["Segregación de Funciones (SoD)","Identificamos y corregimos conflictos de funciones (por ejemplo, que la misma persona que crea un proveedor no sea la que aprueba el pago), mitigando riesgos de fraude interno."],
         ["Cumplimiento Normativo","Alineamos su sistema con estándares internacionales y locales, preparando diagnósticos continuos para asegurar reportes limpios ante auditorías internas y externas."],
         ["Remediación","Solucionamos los hallazgos de auditorías, diagnósticos de seguridad o procesos de mejoramiento continuo."]] },
  { ico:<I.clock style={{width:22,height:22}}/>, cls:"svc-ico-2", t:"Soporte SAP nivel I y II", stages:[3], opt:"Soporte SAP",
    s:"Mesa de ayuda, soporte funcional y Basis, con un punto de entrada y una ruta clara.",
    d:"Mesa de ayuda, soporte funcional y Basis. Cada caso SAP tiene un punto de entrada y una ruta clara.",
    pts:[["Mesa de Ayuda, nivel I","Atiende y resuelve incidentes y requerimientos."],
         ["Soporte Funcional, nivel II","Consultores senior para configuraciones, pruebas y especificaciones."],
         ["Centro de Competencias","Recibe el escalamiento cuando el caso lo requiere."],
         ["Marco de servicio","Metodología ITIL y acuerdos de nivel de servicio."]] },
  { ico:<I.cpu style={{width:22,height:22}}/>, cls:"svc-ico-4", t:"Fábrica de Soluciones SAP", stages:[1, 2], opt:"Fábrica de soluciones SAP",
    s:"Extensiones y adaptaciones SAP a la medida, con código limpio y arquitecturas escalables.",
    d:"Construimos las soluciones que su negocio necesita para diferenciarse. Diseñamos y desarrollamos extensiones o adaptaciones SAP a la medida, asegurando código limpio y arquitecturas escalables.",
    pts:[["Soluciones a la Medida","Desarrollamos reportes específicos, integraciones (APIs) y aplicaciones personalizadas (ej. SAP Fiori o desarrollos en ABAP / BTP) según sus requerimientos de negocio."],
         ["Metodologías Ágiles","Entregamos valor en tiempos cortos y de forma incremental, para que pueda probar avances rápidamente y ajustar el rumbo sin retrasos."],
         ["Gobierno de Calidad","Aplicamos estrictas pruebas de control, documentación técnica y mejores prácticas para garantizar que los desarrollos no afecten la estabilidad de su sistema estándar."]] },
  { ico:<I.chart style={{width:22,height:22}}/>, cls:"svc-ico-6", t:"Analítica y Datos SAP", stages:[1, 2], opt:"Analítica SAP",
    s:"Arquitecturas de datos y tableros interactivos para que su equipo decida con certeza.",
    d:"Transforme el flujo de información de su empresa en una herramienta de predicción y control. Diseñamos arquitecturas de datos y tableros interactivos para que su equipo tome decisiones con total certeza de forma ágil.",
    pts:[["Modelado de Datos","Estructuramos y limpiamos las fuentes de información de su ERP, creando bases sólidas, unificadas y sin silos entre departamentos."],
         ["Reportes Centralizados","Automatizamos la extracción de indicadores para que deje de gastar tiempo armando hojas de cálculo manuales al cierre de mes."],
         ["Dashboards Interactivos","Desarrollamos tableros visuales en tiempo real (usando herramientas como SAP Analytics Cloud, Power BI, etc.) adaptados a los KPI críticos de cada dirección."]] },
  { ico:<I.grow style={{width:22,height:22}}/>, cls:"svc-ico-3", t:"Mejoras y Evolución SAP", stages:[0, 2], opt:"Mejoras y evolución SAP",
    s:"Optimizaciones continuas sobre su ecosistema SAP existente.",
    d:"Su empresa cambia y sus sistemas también deben hacerlo. Maximizamos el rendimiento de su inversión actual identificando y ejecutando optimizaciones continuas sobre su ecosistema SAP existente.",
    pts:[["Oportunidades de Mejora","Auditamos sus flujos de trabajo actuales para eliminar cuellos de botella y procesos redundantes."],
         ["Nuevas Funcionalidades","Activamos y configuramos capacidades nativas de SAP que su negocio necesita para sus nuevos retos."],
         ["Optimización Continua","Adaptamos el sistema a cambios regulatorios, nuevos modelos de ingresos o reestructuraciones operativas."]] },
];

function Services() {
  const [stage, setStage] = useState(null);
  const [detail, setDetail] = useState(null);
  return (
    <section id="servicios" className="section services">
      <div className="wrap">
        <div className="reveal" style={{textAlign:"center",maxWidth:680,margin:"0 auto"}}>
          <div className="eyebrow"><span className="eyebrow-dot"></span>Servicios</div>
          <h2 style={{fontSize:"clamp(26px,3vw,40px)",marginTop:16,color:"var(--navy)"}}>Servicios para cada etapa de su ecosistema SAP</h2>
          <p style={{fontSize:16,color:"var(--slate)",marginTop:12,lineHeight:1.55}}>Elija la etapa en la que está y vea qué servicios le aplican.</p>
        </div>
        <div className="svc-lines reveal" role="group" aria-label="Etapa en la que está su empresa">
          {SERVICE_LINES.map((l,i) => (
            <button type="button" key={l.t} className="svc-line" aria-pressed={stage===i} onClick={() => { setStage(stage===i ? null : i); track("select_stage", { etapa: l.t }); }}>
              <span className="svc-line-ico">{l.ico}</span>
              <span className="svc-line-t">{l.t}</span>
              <span className="svc-line-d">{l.d}</span>
            </button>
          ))}
        </div>
        <div className="svc-grid">
          {SVCS.map((s,i) => (
            <div key={s.t} className="reveal" style={{transitionDelay:(i%3*.06)+"s"}}>
              <article className={"svc-card " + (stage===null ? "" : s.stages.includes(stage) ? "match" : "dim")}>
                <div className={"svc-ico "+s.cls}>{s.ico}</div>
                <h3>{s.t}</h3>
                <p>{s.s}</p>
                <ul>{s.pts.map(([b]) => <li key={b}><I.check/>{b}</li>)}</ul>
                <button type="button" className="svc-open" aria-label={"Ver detalle de " + s.t} onClick={() => { setDetail(i); track("select_service", { servicio: s.t }); }}>
                  Ver detalle <I.arrow className="arr"/>
                </button>
              </article>
            </div>
          ))}
        </div>
        <ServiceDialog i={detail} set={setDetail}/>
      </div>
    </section>
  );
}

function ServiceDialog({ i, set }) {
  const [last, setLast] = useState(0); // conserva el contenido mientras la ventana se cierra
  const open = i !== null;
  const box = useDialog(open, () => set(null));
  useEffect(() => { if (open) setLast(i); }, [i]);
  const s = SVCS[open ? i : last], n = SVCS.length;
  const [ready, setReady] = useState(false); // la ventana no existe en la página ya armada
  useEffect(() => setReady(true), []);
  if (!ready) return null;
  const go = d => set((i + d + n) % n);
  return ReactDOM.createPortal(
    <div className={"modal-overlay " + (open ? "open" : "")} onClick={e => e.target === e.currentTarget && set(null)}>
      <div className="modal-box svc-modal" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="svc-modal-t">
        <button className="modal-close" onClick={() => set(null)} aria-label="Cerrar"><I.close style={{width:16,height:16}}/></button>
        <div className="modal-left">
          <div className="svc-modal-ico">{s.ico}</div>
          <h3 id="svc-modal-t">{s.t}</h3>
          <p>{s.d}</p>
          <button className="btn btn-dark" onClick={() => { set(null); openContact("servicios",s.opt); }}>
            Solicitar asesoría <I.arrow style={{width:14,height:14}} className="arr"/>
          </button>
        </div>
        <div className="modal-right">
          <ul className="svc-modal-pts" key={s.t}>
            {s.pts.map(([b,t]) => <li key={b}><I.check/><div><b>{b}</b><p>{t}</p></div></li>)}
          </ul>
          <div className="svc-modal-nav">
            <button type="button" onClick={() => go(-1)}><I.arrow className="back"/><span><small>Anterior</small>{SVCS[((open?i:last)+n-1)%n].t}</span></button>
            <button type="button" onClick={() => go(1)}><span><small>Siguiente</small>{SVCS[((open?i:last)+1)%n].t}</span><I.arrow/></button>
          </div>
        </div>
      </div>
    </div>, document.body);
}

// ======== METHODOLOGY ========
const PHASES = [
  { n:1, t:"Evaluación y planeación del roadmap", steps:[
    ["Preparación",       "Alcance, plan, roles y kick off."],
    ["Exploración",       "Modelo de negocio, mandantes y licencias."]] },
  { n:2, t:"Implementación del roadmap", steps:[
    ["Realización",       "Parametrización, pruebas y roles."],
    ["Despliegue",        "Plan de cutover y capacitación."],
    ["Go Live y soporte", "Salida en vivo y soporte a productivo."]] },
];
const STEPS = PHASES.flatMap(p => p.steps);

function Methodology() {
  return (
    <section id="metodo" className="section method">
      <div className="wrap">
        <div className="reveal" style={{textAlign:"center",maxWidth:640,margin:"0 auto 0"}}>
          <div className="eyebrow"><span className="eyebrow-dot"></span>Cómo llevamos un proyecto</div>
          <h2 style={{fontSize:"clamp(24px,2.8vw,38px)",marginTop:16}}>Dos fases, cinco etapas y un roadmap definido</h2>
        </div>
        <div className="method-track">
          <div className="method-line"></div>
          <div className="method-grid">
            {PHASES.map(p => (
              <React.Fragment key={p.n}>
                <div className={"method-phase p"+p.n}><b>Fase {p.n}</b> {p.t}</div>
                {p.steps.map(([t,d]) => {
                  const i = STEPS.findIndex(s => s[0] === t);
                  return (
                    <div key={t} className="method-step reveal" style={{transitionDelay:(i*.08)+"s"}}>
                      <div className="method-node">
                        <div className="method-node-inner">{i+1}</div>
                      </div>
                      <div className="method-step-body">
                        <h4>{t}</h4>
                        <p>{d}</p>
                      </div>
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ======== PRODUCTS ========
const PRODUCTS = [
  { tag:"Datos maestros", ico:<I.layers style={{width:24,height:24}}/>, name:"Flag Master Materials®",
    subtitle:"Gobierno y Control de Datos Maestros de Materiales",
    desc:"Elimine los errores de inventario y las ineficiencias en compras. Implementamos una solución integral para gobernar, normalizar y garantizar la trazabilidad total del catálogo de materiales de su empresa en SAP.",
    pts:[["Reglas de Calidad Automáticas","Establecemos estándares estrictos de catalogación y taxonomía para evitar la creación de códigos duplicados o descripciones ambiguas."],
         ["Flujos de Aprobación Centralizados","Automatizamos los flujos de trabajo (workflows) para que cada alta o modificación de material pase por las validaciones correctas antes de afectar la operación."],
         ["Visibilidad de Extremo a Extremo","Otorgamos un control total a las áreas de abastecimiento y operaciones, asegurando que utilicen información confiable, limpia y auditable."]] },
  { tag:"Seguridad", ico:<I.bolt style={{width:22,height:22}}/>, name:"Flag Risk Alerts®",
    subtitle:"Acelerador de Gestión de Riesgos SAP",
    desc:"Tome el control preventivo de su ERP. Implementamos un acelerador especializado que le permite identificar, priorizar y monitorear vulnerabilidades y riesgos operativos dentro de su ecosistema SAP de forma ágil y centralizada.",
    pts:[["Alertas Tempranas","Reciba notificaciones automatizadas ante comportamientos inusuales, accesos no autorizados o desviaciones críticas antes de que afecten la operación."],
         ["Priorización Inteligente","Clasifique las amenazas y brechas de seguridad según su nivel de impacto financiero u operativo, permitiendo a su equipo técnico actuar primero en lo más crítico."],
         ["Visibilidad Ejecutiva","Acceda a tableros de control de alto nivel diseñados para directores y comités de auditoría, mostrando el estado de salud y riesgo del negocio en tiempo real."]] },
  { tag:"Seguridad", ico:<I.shield style={{width:22,height:22}}/>, name:"Flag Security Assistant®", desc:"Herramienta de apoyo para la gestión en SAP de:",
    pts:[["Roles"],["Autorizaciones"],["Controles"],["Segregación de funciones"]] },
  { tag:"Procesos", ico:<I.cpu style={{width:22,height:22}}/>, name:"Automatización de procesos SAP", desc:"Aceleradores digitales para tareas repetitivas sobre procesos SAP. Se automatizan las reglas y su equipo decide, para reducir:",
    pts:[["Carga operativa"],["Errores manuales"],["Tiempos de ejecución"]] },
  { tag:"Asistentes", ico:<I.users style={{width:22,height:22}}/>, name:"Bots conversacionales", desc:"Asistentes que ayudan a:",
    pts:[["Orientar usuarios"],["Resolver dudas frecuentes"],["Apoyar el soporte SAP"],["Facilitar la captura de necesidades"]] },
  { tag:"Seguridad", ico:<I.shield style={{width:22,height:22}}/>, name:"Flag Risk Diagnostic Tool",
    subtitle:"Diagnóstico de Seguridad SAP",
    desc:"Evaluamos a fondo el ambiente productivo de su sistema SAP para garantizar un control total de los accesos corporativos. Este análisis se enfoca en tres pilares críticos:",
    pts:[["Estructura de roles y perfiles","Verificación de accesos asignados a los usuarios."],
         ["Segregación de funciones (SoD)","Prevención de conflictos operacionales y riesgos de fraude."],
         ["Control de programas","Revisión de transacciones y ejecuciones configuradas."]],
    note:"El diagnóstico se ejecuta bajo la matriz estándar de Flag Soluciones, una herramienta especializada que contrasta el estado actual de su plataforma frente a 221 riesgos críticos de Segregación de Funciones (SoD)." },
];

// Una escena por producto: lo muestra trabajando con un ejemplo. --t es el momento (ms) en que entra cada pieza y
// data-p la une con el beneficio número p, que la resalta al pasar el mouse. El texto ya lo dice todo, por eso es decorativa.
const at = (t, k) => ({ "--t": t, ...(k && { "--k": k }) });
const SCENES = [
  <div className="sc-merge">
    <div className="sc-raw">
      {["Tornillo hex. 1/2","TORNILLO HEXAG 1/2 PULG","Torn. hexagonal 1/2 in"].map((n,i) => <div key={n} className="sc-card sa" style={at(i*140,"scLeft")}>{n}</div>)}
    </div>
    <svg className="sc-join" viewBox="0 0 60 180" preserveAspectRatio="none">
      {["M0 30C40 30 20 90 60 90","M0 90H60","M0 150C40 150 20 90 60 90"].map(d => <path key={d} d={d} pathLength="1" className="sa" style={at(620,"scDraw")}/>)}
    </svg>
    <div className="sc-card sc-master sa" style={at(980)}>
      <small>Registro único</small>
      <b data-p="1">Tornillo hexagonal 1/2"</b>
      <span className="sc-pill ok sa" data-p="2" style={at(1350,"scPop")}><I.check/>Aprobado</span>
      <div className="sc-uses" data-p="3">{["Compras","Inventario","Producción"].map((n,i) => <span key={n} className="sa" style={at(1600+i*110)}>{n}</span>)}</div>
    </div>
  </div>,
  <div className="sc-risk">
    <div className="sc-card sc-alert sa" data-p="1" style={at(0,"scDown")}><I.bolt/><span><b>Alerta temprana</b>Comportamiento inusual detectado</span></div>
    <div className="sc-card sc-rank" data-p="2">
      {[["Acceso no autorizado","Crítico",100,2],["Desviación en un proceso","Alto",72,-1],["Permiso sin uso","Medio",44,-1]].map(([n,l,w,d],i) => (
        <div key={n} className={"sc-row sa l"+i} style={{...at(900,"scRank"),"--from":d}}><span>{n}</span><em>{l}</em><i style={{"--w":w/100}}></i></div>
      ))}
    </div>
    <div className="sc-card sc-exec sa" data-p="3" style={at(1600)}><I.chart/><span><b>Vista ejecutiva</b>Primero, lo que más afecta al negocio</span></div>
  </div>,
  <div className="sc-sod">
    <div className="sc-card sc-user"><I.users/><b data-p="1">Analista de compras</b><span className="sc-pill" data-p="2">Crear proveedor</span></div>
    <div className="sc-card sc-user"><I.users/><b data-p="1">Jefe de tesorería</b><span className="sc-pill sa" data-p="2" style={at(800,"scMove")}>Aprobar pago</span></div>
    <div className="sc-card sc-verdict" data-p="3">
      <span className="sa" style={at(0,"scOut")}><I.bolt/>Una persona crea y paga: conflicto</span>
      <span className="sa" data-p="4" style={at(1500)}><I.shield/>Funciones separadas</span>
    </div>
  </div>,
  <div className="sc-card sc-flow">
    <i className="sa" style={at(200,"scGrow")}></i>
    {[["Solicitud","Un pedido de compra"],["Reglas","Monto, proveedor y centro validados"],["Su equipo decide","Aprobación con un clic"],["SAP","Pedido registrado"]].map(([n,d],i) => (
      <div key={n}><span className="sc-dot sa" style={at(200+i*480,"scDot")}><I.check/></span><span className="sa" style={at(260+i*480)}><b>{n}</b>{d}</span></div>
    ))}
  </div>,
  <div className="sc-chat">
    <p className="me sa" data-p="1" style={at(0)}>¿Cómo creo una solicitud de pedido?</p>
    <p className="sa" data-p="2" style={at(1000)}>Use la transacción ME51N e indique material y cantidad.</p>
    <p className="me sa" data-p="4" style={at(1700)}>Me sale un error de autorización.</p>
    <p className="sa" data-p="3" style={at(2600)}>Paso su caso al equipo de soporte SAP con el detalle.</p>
    <span className="sc-type sa" style={at(350,"scType")}><i></i><i></i><i></i></span>
  </div>,
  // 17 × 13 = 221 puntos: uno por cada riesgo de la matriz.
  <div className="sc-scan">
    <div className="sc-count"><b>221</b>riesgos críticos de segregación de funciones en la matriz</div>
    <div className="sc-dots">
      <i></i><i className="sa" style={at(200,"scScan")}></i>
      {[[3,2],[6,9],[9,5],[12,10],[14,3]].map(([x,y]) => <span key={x} className="sa" style={{...at(200+x*90,"scPop"),"--x":x,"--y":y}}></span>)}
    </div>
    <div className="sc-key"><span data-p="1">Riesgo contrastado</span><span data-p="2">Conflicto por resolver</span></div>
  </div>,
];

function Products() {
  const [{ active, dir, open, moved }, setView] = useState({ active: 0, dir: 1, open: true, moved: false });
  const root = useRef(null);
  const show = (i, open = true) => setView(p => p.active === i && p.open === open ? p : { active: i, dir: i < p.active ? -1 : 1, open, moved: true });
  const [enter, leave] = useIntent(show);
  const [play, setPlay] = useState(false);
  useEffect(() => { // la primera escena espera a que el escenario esté a la vista
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPlay(true); io.disconnect(); } }, { rootMargin: "0px 0px -35% 0px" });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => { // cuenta como interés si se queda dos segundos en el producto, venga del mouse, del teclado o del toque
    if (!moved || !open) return;
    const t = setTimeout(() => track("select_product", { producto: PRODUCTS[active].name }), 2000);
    return () => clearTimeout(t);
  }, [active, open, moved]);
  const tilt = e => {
    if (e.pointerType !== "mouse") return;
    const b = root.current.getBoundingClientRect();
    root.current.style.setProperty("--px", ((e.clientX - b.left) / b.width - .5).toFixed(3));
    root.current.style.setProperty("--py", ((e.clientY - b.top) / b.height - .5).toFixed(3));
  };
  const items = () => root.current.querySelectorAll(".prod-item");
  const pick = i => {
    leave();
    const narrow = window.matchMedia("(max-width:860px)").matches;
    show(i, !(narrow && i === active && open));
    requestAnimationFrame(() => items()[i].scrollIntoView({block:"nearest"}));
  };
  // Si el mouse va hacia el detalle, pasar sobre otro producto no lo cambia enseguida.
  const hover = (i, e) => enter(i, e.movementY > Math.abs(e.movementX) ? 400 : 140);
  const keys = (i, e) => {
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: PRODUCTS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = (to + PRODUCTS.length) % PRODUCTS.length;
    items()[n].focus();
    show(n);
  };
  const next = n => { pick(n); requestAnimationFrame(() => root.current.querySelector("#prod-" + n + " .prod-next").focus({preventScroll:true})); };
  return (
    <section id="productos" className="section acc">
      <div className="wrap">
        <div className="reveal" style={{textAlign:"center",maxWidth:680,margin:"0 auto"}}>
          <div className="eyebrow"><span className="eyebrow-dot"></span>Productos FLAG</div>
          <h2 style={{fontSize:"clamp(26px,3vw,40px)",marginTop:16}}>Productos FLAG para optimizar procesos SAP</h2>
          <p style={{fontSize:16,marginTop:12,lineHeight:1.55}}>Herramientas y capacidades desarrolladas a partir de nuestra experiencia para mejorar gobierno, seguridad, automatización y eficiencia operativa.</p>
        </div>
        <div ref={root} className={"prod " + (play ? "play " : "") + (moved ? "go " : "") + (open ? "" : "shut")} style={{"--i":active,"--d":dir}} onPointerMove={tilt}>
          {PRODUCTS.map((p,i) => { const n = (i+1) % PRODUCTS.length; return (
            <React.Fragment key={p.name}>
              <button type="button" className={"prod-item " + (active===i?"on":"")}
                aria-expanded={active===i && open} aria-controls={"prod-"+i}
                onMouseEnter={e => hover(i, e)} onMouseLeave={leave} onClick={() => pick(i)} onKeyDown={e => keys(i, e)}>
                <span className={"prod-ico m"+i}>{p.ico}</span>
                <span><b>{p.name}</b><small>{p.tag}</small></span>
                <I.chevronDown className="prod-go"/>
              </button>
              <div id={"prod-"+i} className={"prod-panel " + (p.desc.endsWith(":") ? "brief " : "") + (active===i?"on":"")}>
                <div className="prod-copy">
                  <h3>{p.name}</h3>
                  {p.subtitle && <p className="prod-sub">{p.subtitle}</p>}
                  <p className="prod-desc">{p.desc}</p>
                </div>
                <div className="scene" aria-hidden="true">{SCENES[i]}<small className="sc-note">Ejemplo ilustrativo</small></div>
                <ul className={"prod-pts " + (p.pts[0][1] ? "" : "solo")}>{p.pts.map(([t,d]) => <li key={t}><I.check/><span><b>{t}</b>{d}</span></li>)}</ul>
                {p.note && <p className="prod-note">{p.note}</p>}
                <div className="prod-foot">
                  <button type="button" className="btn prod-cta" onClick={() => openContact("productos","Productos FLAG",p.name)}>
                    Solicitar información <I.arrow className="arr"/>
                  </button>
                  <button type="button" className="prod-next" onClick={() => next(n)}>
                    <span><small>Siguiente</small><b>{PRODUCTS[n].name}</b></span><I.chevronDown/>
                  </button>
                </div>
              </div>
            </React.Fragment>
          ); })}
          <span className="prod-tab" aria-hidden="true"></span>
        </div>
      </div>
    </section>
  );
}

// ======== CLIENTES ========
const CLIENTS_ALL = [
  ["Grupo Nutresa","nutresa"], ["Grupo Argos","argos"], ["Grupo SURA","sura"], ["Bavaria","bavaria"],
  ["Corona","corona"], ["Celsia","celsia"], ["ISAGEN","isagen"], ["Metro de Medellín","metro"],
  ["Grupo Familia","familia"], ["Haceb","haceb"], ["Hermeco","hermeco"], ["ISA Intercolombia","isa"],
  ["Tigo UNE","tigoune"], ["Uniban","uniban"], ["Solla","solla"], ["Auteco","auteco"],
  ["Cerro Matoso","cerromatoso"], ["Coninsa","coninsa"], ["Mineros","mineros"], ["Sofasa","sofasa"],
  ["Comfama","comfama"], ["Imusa","imusa"], ["Crystal","crystal"], ["Berry","berry"],
];

// La fila se repite para que el recorrido no tenga corte; la copia no se lee dos veces.
const ClientRow = ({ list, back }) => (
  <div className={"cl-row " + (back ? "back" : "")}>
    {[false,true].map(copy => (
      <ul key={copy} aria-hidden={copy || undefined}>
        {list.map(([n,f]) => (
          <li key={f} className="cl-card">
            <img src={"assets/client-"+f+".png"} alt="" width="304" height="144" loading="lazy"/>
            <span>{n}</span>
          </li>
        ))}
      </ul>
    ))}
  </div>
);

function ClientsV2() {
  const [still, setStill] = useState(false);
  const half = CLIENTS_ALL.length / 2;
  return (
    <section id="clientes" className="clients-v2">
      <div className="wrap">
        <div className="clients-v2-head reveal">
          <div className="eyebrow"><span className="eyebrow-dot"></span>Clientes</div>
          <h2>Empresas que han confiado en FLAG</h2>
          <p>Organizaciones de diferentes sectores que confían en nuestro acompañamiento para operar, soportar y evolucionar sus soluciones SAP.</p>
        </div>
      </div>
      <div className="reveal">
        <div className={"cl-rows " + (still ? "still" : "")}>
          <ClientRow list={CLIENTS_ALL.slice(0, half)}/>
          <ClientRow list={CLIENTS_ALL.slice(half)} back/>
        </div>
      </div>
      <button type="button" className="cl-pause" onClick={() => setStill(!still)}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d={still ? "M7 4v16l13-8z" : "M6 4h4v16H6zM14 4h4v16h-4z"}/></svg>
        {still ? "Reanudar movimiento" : "Pausar movimiento"}
      </button>
    </section>
  );
}

// ======== NOSOTROS ========
function Nosotros() {
  return (
    <section id="nosotros" className="section about">
      <div className="wrap">
        <div className="about-wrap">
          <div className="reveal">
            <div className="eyebrow"><span className="eyebrow-dot"></span>Trayectoria</div>
            <h2 style={{fontSize:"clamp(26px,3vw,40px)",marginTop:16,marginBottom:18,color:"var(--navy)"}}>30 años acompañando la evolución SAP de las empresas</h2>
            <p style={{fontSize:16,color:"var(--slate)",lineHeight:1.65,marginBottom:16}}>Desde 1996, FLAG Soluciones acompaña a organizaciones de diferentes sectores en la implementación, soporte y evolución de soluciones SAP.</p>
            <p style={{fontSize:16,color:"var(--slate)",lineHeight:1.65,marginBottom:28}}>Nuestra trayectoria nos permite combinar conocimiento funcional, experiencia técnica y cercanía consultiva para entregar soluciones confiables y sostenibles.</p>
            <button className="btn btn-primary" onClick={() => openContact("nosotros")}>
              Hablar con un consultor <I.arrow style={{width:14,height:14}} className="arr"/>
            </button>
          </div>
          <div className="about-stats reveal" style={{transitionDelay:".1s"}}>
            {[["1996","Año de fundación"],["30 años","De experiencia SAP"],["2 países","Colombia y Paraguay"],["Multisector","Manufactura, energía, alimentos y más"]].map(([v,l]) => (
              <div key={l} className="astat"><div className="astat-val">{v}</div><div className="astat-lbl">{l}</div></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ======== CONTACT FORM ========
const SOL_OPTIONS = ["Proyectos y consultoría SAP","GROW with SAP","RISE with SAP","SAP BTP","Analítica SAP","Seguridad SAP","Soporte SAP","Fábrica de soluciones SAP","Mejoras y evolución SAP","Productos FLAG","Otro"];
const EMPTY_FORM = {nombre:"",empresa:"",cargo:"",correo:"",celular:"",solucion:"",mensaje:""};
const REQUIRED = {
  nombre:  v => v.trim() ? "" : "Escriba su nombre.",
  empresa: v => v.trim() ? "" : "Escriba el nombre de su empresa.",
  correo:  v => /^\S+@\S+\.\S+$/.test(v.trim()) ? "" : "Escriba un correo como nombre@empresa.com.",
};

// Un solo estado para el formulario de la página y el de la ventana: lo escrito no se pierde.
function useContactForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | sent | failed
  const boton = useRef("formulario"), started = useRef(false);

  const note = useRef("");
  const suggest = m => { const old = note.current; note.current = m; setForm(p => !p.mensaje || p.mensaje === old ? {...p, mensaje: m} : p); }; // nunca pisa lo que la persona escribió
  const set = (k,v) => { setForm(p => ({...p,[k]:v})); if (errors[k]) setErrors(p => ({...p,[k]:""})); };
  const check = k => { if (REQUIRED[k] && form[k].trim()) setErrors(p => ({...p,[k]:REQUIRED[k](form[k])})); };
  const start = () => { if (!started.current) { started.current = true; track("form_start", { boton: boton.current }); } };

  const submit = e => {
    e.preventDefault();
    if (status === "loading") return;
    const errs = Object.fromEntries(Object.keys(REQUIRED).map(k => [k, REQUIRED[k](form[k])]).filter(([,m]) => m));
    const bad = Object.keys(errs);
    if (bad.length) {
      setErrors(errs);
      e.currentTarget.querySelector(`[name=${bad[0]}]`).focus();
      track("form_error", { campos: bad.join(",") });
      return;
    }
    setStatus("loading");
    // contacto.php responde 204 solo si el correo salió; con cualquier otra respuesta se ofrece el correo.
    fetch(CONTACT_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, boton: boton.current, origen: "Landing Flag Soluciones" })
    })
    .then(r => {
      if (r.status !== 204) throw new Error("HTTP " + r.status);
      setStatus("sent");
      track("generate_lead", { boton: boton.current, opcion: form.solucion || "Sin elegir" });
    })
    .catch(() => { setStatus("failed"); track("form_failed", { boton: boton.current }); });
  };

  const mailHref = () => {
    const body = [["Nombre",form.nombre],["Empresa",form.empresa],["Cargo",form.cargo],["Correo",form.correo],["Celular",form.celular],["Solución de interés",form.solucion],["Mensaje",form.mensaje]]
      .filter(([,v]) => v.trim()).map(([k,v]) => k + ": " + v).join("\r\n");
    return "mailto:contacto@flagsoluciones.com?subject=" + encodeURIComponent("Solicitud de asesoría SAP") + "&body=" + encodeURIComponent(body);
  };

  const reset = () => { setStatus("idle"); setErrors({}); setForm(EMPTY_FORM); };
  return { form, errors, status, boton, set, suggest, check, start, submit, mailHref, reset };
}

function ContactForm({ f, id, active, onClose }) {
  const { form, errors, status } = f;
  const done = useRef(null);
  useEffect(() => { if (status === "sent" && active) done.current.focus({preventScroll:true}); }, [status]);

  if (status === "sent") return (
    <div className="success-anim" role="status" tabIndex={-1} ref={done}>
      <div className="success-ring"><I.check style={{width:30,height:30}}/></div>
      <h3>¡Solicitud enviada!</h3>
      <p>Gracias por contactarnos. Nuestro equipo revisará su solicitud y se comunicará con usted próximamente.</p>
      <div className="success-btns">
        <button type="button" className="btn btn-primary" onClick={f.reset}>Enviar otra solicitud</button>
        {onClose && <button type="button" className="btn btn-secondary" onClick={onClose}>Cerrar</button>}
      </div>
    </div>
  );

  const loading = status === "loading";
  return (
    <form className="cform" onSubmit={f.submit} onFocus={f.start} noValidate aria-label="Solicitar asesoría SAP">
      <div className="form-grid">
        {[["nombre","Nombre","text","Su nombre completo","name"],
          ["empresa","Empresa","text","Nombre de la empresa","organization"],
          ["correo","Correo corporativo","email","nombre@empresa.com","email"],
          ["celular","Celular","tel","+57 300 000 0000","tel"],
          ["cargo","Cargo","text","Su cargo o rol","organization-title"]
        ].map(([k,label,type,ph,auto]) => (
          <div key={k} className="form-field">
            <label htmlFor={id+k}>{label}{!REQUIRED[k] && <span className="opt"> (opcional)</span>}</label>
            <input id={id+k} name={k} type={type} value={form[k]} placeholder={ph} autoComplete={auto} required={!!REQUIRED[k]}
              className={errors[k]?"has-error":""} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? id+k+"-e" : undefined}
              onChange={e => f.set(k,e.target.value)} onBlur={() => f.check(k)}/>
            {errors[k] && <div className="field-err" id={id+k+"-e"}>{errors[k]}</div>}
          </div>
        ))}
        <div className="form-field">
          <label htmlFor={id+"solucion"}>Solución de interés<span className="opt"> (opcional)</span></label>
          <select id={id+"solucion"} name="solucion" value={form.solucion} onChange={e => f.set("solucion",e.target.value)}>
            <option value="">Seleccione una opción</option>
            {SOL_OPTIONS.map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div className="form-field full">
          <label htmlFor={id+"mensaje"}>Necesidad o mensaje<span className="opt"> (opcional)</span></label>
          <textarea id={id+"mensaje"} name="mensaje" rows="3" value={form.mensaje} placeholder="Ejemplo: queremos migrar de ECC a S/4HANA el próximo año"
            onChange={e => f.set("mensaje",e.target.value)}/>
        </div>
      </div>
      {status === "failed" && (
        <div className="form-fail" role="alert">
          No pudimos enviar su solicitud. Sus datos siguen aquí: inténtelo de nuevo o <a href={f.mailHref()}>envíela por correo</a>.
        </div>
      )}
      <button type="submit" className="btn btn-primary cform-send" aria-disabled={loading}>
        {loading ? <><span className="btn-spinner"/> Enviando…</> : <>Solicitar asesoría SAP <I.arrow className="arr"/></>}
      </button>
      <p className="cform-legal">Al enviar, autoriza el uso de sus datos para responder esta solicitud, según el <a href={DATA_POLICY} target="_blank" rel="noopener noreferrer">tratamiento de datos personales</a>.</p>
    </form>
  );
}

function ContactModal({ open, onClose, f }) {
  const box = useDialog(open, onClose);
  if (!open) return null;
  return (
    <div className="modal-overlay open" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="contact-t">
        <button className="modal-close" onClick={onClose} aria-label="Cerrar"><I.close style={{width:16,height:16}}/></button>
        <div className="modal-left">
          <img src="assets/flag-logo.png" alt="" className="modal-left-logo"/>
          <p className="modal-left-t">Hablemos sobre la evolución de su ecosistema SAP</p>
          <NextSteps/>
          <DirectContact/>
        </div>
        <div className="modal-right">
          {f.status !== "sent" && <h3 id="contact-t">Solicitar asesoría SAP</h3>}
          <ContactForm f={f} id="m-" active={open} onClose={onClose}/>
        </div>
      </div>
    </div>
  );
}

const NextSteps = () => (
  <ol className="next-steps">
    <li><strong>Revisamos su caso.</strong> Lo lee un consultor SAP.</li>
    <li><strong>Lo contactamos.</strong> Aclaramos dudas y prioridades con usted.</li>
    <li><strong>Definimos el camino.</strong> Acordamos cómo podemos acompañarlo.</li>
  </ol>
);

const DirectContact = () => (
  <div className="direct">
    <a href="tel:+576044446609"><I.phone/> +57 (604) 444 6609</a>
    <a href="mailto:contacto@flagsoluciones.com"><I.mail/> contacto@flagsoluciones.com</a>
  </div>
);

// ======== PREGUNTAS FRECUENTES ========
// build.mjs también las publica como datos estructurados: el texto visible y el de Google son el mismo.
const FAQS = [
  ["¿Qué hace FLAG Soluciones?",
   "FLAG Soluciones es una empresa de consultoría SAP con sede en Medellín, Colombia, y SAP Silver Partner. Desde 1996 acompaña a empresas en la implementación, el soporte, la seguridad y la evolución de sus sistemas SAP. Atiende en Colombia y Paraguay."],
  ["¿Qué tipos de proyectos SAP ofrece FLAG?",
   "Cinco: implementaciones, migraciones, upgrade, rollout y optimizaciones. Una implementación pone SAP en marcha por primera vez. Una migración lleva su sistema actual a SAP S/4HANA. Un upgrade actualiza la versión. Un rollout extiende el modelo a nuevas sedes, sociedades o países. Una optimización ajusta lo que ya tiene."],
  ["¿Hasta cuándo da SAP mantenimiento a SAP ECC?",
   "SAP mantiene ECC 6.0 con los paquetes de mejora 6 a 8 hasta el 31 de diciembre de 2027, con una extensión opcional de pago hasta el 31 de diciembre de 2030. Para los paquetes anteriores, ese mantenimiento terminó el 31 de diciembre de 2025. Si su empresa usa ECC, conviene definir desde ya la ruta hacia SAP S/4HANA."],
  ["¿Qué diferencia hay entre RISE with SAP y GROW with SAP?",
   "GROW with SAP es para empresas que empiezan de cero en la nube: usa SAP S/4HANA Cloud Public Edition, con procesos estándar. RISE with SAP es para empresas que ya operan SAP y quieren pasar a la nube: su núcleo es SAP S/4HANA Cloud Private Edition, que permite conservar desarrollos propios."],
  ["¿Qué incluye el soporte SAP de FLAG?",
   "Incluye soporte de nivel I y nivel II. La mesa de ayuda, nivel I, atiende y resuelve incidentes y requerimientos. El soporte funcional, nivel II, cubre configuraciones, pruebas y especificaciones con consultores senior. Si el caso lo requiere, escala al Centro de Competencias. El servicio usa metodología ITIL y acuerdos de nivel de servicio."],
  ["¿Cómo ayuda FLAG con la seguridad y los accesos en SAP?",
   "FLAG diseña los roles y autorizaciones, identifica conflictos de segregación de funciones (SoD) y corrige los hallazgos de auditoría. Un conflicto típico es que la misma persona pueda crear un proveedor y aprobar su pago."],
  ["¿Cómo solicito una asesoría SAP?",
   "Complete el formulario de esta página, escriba a contacto@flagsoluciones.com o llame al +57 (604) 444 6609. Un consultor revisa su caso y se comunica con usted para definir cómo acompañarlo."],
];

function Faq() {
  return (
    <section id="preguntas" className="section faq">
      <div className="wrap faq-wrap">
        <div className="faq-head reveal">
          <h2>Preguntas frecuentes sobre SAP y FLAG</h2>
          <p>Si la suya no está aquí, pregúntele directamente a un consultor.</p>
          <button className="btn btn-secondary" onClick={() => openContact("preguntas")}>Hacer una pregunta <I.arrow className="arr"/></button>
        </div>
        <div className="faq-list reveal">
          {FAQS.map(([q,a],i) => (
            <details key={q} className="faq-item" name="faq" open={i===0}>
              <summary>{q}<I.chevronDown/></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// ======== CTA + CONTACT ========
function CtaAndContact() {
  const [open, setOpen] = useState(false);
  const f = useContactForm();
  const now = useRef(null);
  now.current = f;

  useEffect(() => {
    window.openContactModal = (boton, sol, nota) => { f.boton.current = boton; if (sol) now.current.set("solucion", sol); if (nota) now.current.suggest(nota); setOpen(true); };
    return () => { delete window.openContactModal; };
  }, []);

  return (
    <>
      <section id="contacto" className="cta-final">
        <div className="cta-final-inner">
          <div className="cta-orb cta-orb-1"></div>
          <div className="cta-orb cta-orb-2"></div>
          <div className="cta-grid-bg"></div>
          <div className="wrap cta-wrap">
            <div className="cta-copy reveal">
              <h2>Hablemos sobre la <em>evolución</em> de su ecosistema SAP</h2>
              <p className="cta-final-sub">Cuéntenos en qué punto está y qué necesita resolver. Esto es lo que sigue:</p>
              <NextSteps/>
              <DirectContact/>
            </div>
            <div className="cta-card reveal">
              <ContactForm f={f} id="c-" active={!open}/>
            </div>
          </div>
        </div>
      </section>
      <ContactModal open={open} onClose={() => setOpen(false)} f={f}/>
    </>
  );
}

// En celular: aparece cuando el botón del inicio ya no se ve y se va al llegar al formulario.
function StickyCta() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const seen = new Set();
    const io = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      setShow(!seen.size);
    });
    document.querySelectorAll(".hero-cta,#contacto,.footer").forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className={"sticky-cta " + (show ? "show" : "")}>
      <a className="btn btn-secondary sticky-tel" href="tel:+576044446609" aria-label="Llamar a FLAG Soluciones"><I.phone/></a>
      <button className="btn btn-primary" onClick={() => openContact("barra-movil")}>
        Solicitar asesoría SAP <I.arrow className="arr"/>
      </button>
    </div>
  );
}

// ======== FOOTER ========
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-wave"><svg viewBox="0 0 1440 48" preserveAspectRatio="none"><path d="M0,24 C360,48 720,0 1440,24 L1440,48 L0,48 Z" fill="#071B4D"/></svg></div>
      <div className="wrap">
        <div className="footer-top">
          <div>
            <img src="assets/flag-logo.png" alt="Flag Soluciones" className="footer-logo"/>
            <p className="footer-tag">La confianza que da la experiencia. Proyectos y consultoría SAP, soporte, seguridad, analítica y productos propios desde 1996.</p>
            <div className="footer-badges">
              <span className="f-badge">SAP Silver Partner</span>
              <span className="f-badge">Desde 1996</span>
              <span className="f-badge">CO · PY</span>
            </div>
            <div className="f-soc">
              <a href="https://co.linkedin.com/company/flag-soluciones" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><I.linkedin style={{width:16,height:16}}/></a>
              <a href="https://www.facebook.com/people/FlagSoluciones/100063155324379/" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><I.fb style={{width:16,height:16}}/></a>
            </div>
          </div>
          <div className="footer-col">
            <h5>Soluciones</h5>
            <ul>
              <li><a href="#soluciones">GROW with SAP</a></li>
              <li><a href="#soluciones">RISE with SAP</a></li>
              <li><a href="#soluciones">SAP BTP</a></li>
              <li><a href="#soluciones">Analítica SAP</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h5>Compañía</h5>
            <ul>
              <li><a href="#proyectos">Proyectos</a></li>
              <li><a href="#servicios">Servicios</a></li>
              <li><a href="#productos">Productos</a></li>
              <li><a href="#clientes">Clientes</a></li>
              <li><a href="#nosotros">Nosotros</a></li>
              <li><a href="#preguntas">Preguntas frecuentes</a></li>
              <li><a href="trabaja-con-nosotros.html">Trabaja con nosotros</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h5>Contacto</h5>
            <ul className="f-contact-list">
              <li>
                <span className="f-ico"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></span>
                <span>Medellín · El Poblado<br/><span style={{color:"rgba(255,255,255,.72)"}}>Cra. 42 N° 3 Sur-81 · Torre 1 · Piso 15</span></span>
              </li>
              <li>
                <span className="f-ico"><I.phone style={{width:13,height:13}}/></span>
                <span><a href="tel:+576044446609">+57 (604) 444 6609</a><br/><a href="tel:+573145897949">+57 314 589 7949</a></span>
              </li>
              <li>
                <span className="f-ico"><I.mail style={{width:13,height:13}}/></span>
                <a href="mailto:contacto@flagsoluciones.com">contacto@flagsoluciones.com</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <div>© 2026 Flag Soluciones S.A.S. · NIT 811.003.463-2</div>
          <div className="footer-legal">
            <a href="https://flagsoluciones.com/wp-content/uploads/2016/11/AVISO-DE-PRIVACIDAD.pdf" target="_blank" rel="noopener noreferrer">Aviso de privacidad</a><span className="sep">·</span>
            <a href={DATA_POLICY} target="_blank" rel="noopener noreferrer">Tratamiento de datos personales</a><span className="sep">·</span>
            <a href="mailto:contacto@flagsoluciones.com?subject=PQRSF">PQRSF</a>
            <span className="sep ck-pref">·</span><button type="button" className="ck-pref" data-cookies>Preferencias de cookies</button>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ======== APP ========
function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <React.Fragment>
      <ScrollProgress />
      <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main id="main-content">
        <Hero />
        <Projects />
        <Methodology />
        <SilverPartner />
        <Solutions />
        <Services />
        <Products />
        <ClientsV2 />
        <Nosotros />
        <Faq />
        <CtaAndContact />
      </main>
      <Footer />
      <BackToTop />
      <StickyCta />
    </React.Fragment>
  );
}

ReactDOM.hydrateRoot(document.getElementById("root"), <App />);

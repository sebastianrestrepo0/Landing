import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

const page = read("index.html");
const index = read("app.jsx").replaceAll("\r\n", "\n"); // fuente de la página
const styles = read("styles.css");
const careersPath = new URL("trabaja-con-nosotros.html", root);
const careers = existsSync(careersPath) ? read("trabaja-con-nosotros.html") : "";

function assertIncludes(source, expected, label = expected) {
  assert.ok(source.includes(expected), `Missing ${label}`);
}

function assertNotIncludes(source, unexpected, label = unexpected) {
  assert.ok(!source.includes(unexpected), `Unexpected ${label}`);
}

function assertOrder(source, items, label) {
  let previous = -1;
  for (const item of items) {
    const index = source.indexOf(item);
    assert.ok(index > previous, `${label}: ${item} is missing or out of order`);
    previous = index;
  }
}

// ——— Página armada: lo que leen Google y las IA sin ejecutar JavaScript ———
const sha = createHash("sha256").update(index).digest("hex");
assertIncludes(read("app.js"), sha, "app.js al día con app.jsx (correr: node build.mjs)");
assertIncludes(page, '<html lang="es">', "Spanish lang attribute");
const title = page.match(/<title>(.*?)<\/title>/)[1], description = page.match(/name="description" content="([^"]+)"/)[1];
assert.ok(/SAP/.test(title) && /Colombia/.test(title) && title.length <= 70, "SEO title");
assert.ok(description.length >= 120 && description.length <= 160, `SEO meta description: ${description.length}`);
const site = page.match(/rel="canonical" href="([^"]+)"/)[1];
assertIncludes(read("robots.txt"), `Sitemap: ${site}sitemap.xml`, "robots sitemap");
assertIncludes(read("sitemap.xml"), `<loc>${site}</loc>`, "sitemap home");
assertIncludes(careers, `rel="canonical" href="${site}trabaja-con-nosotros.html"`, "careers canonical");
assert.ok(existsSync(new URL("assets/og-flag.png", root)), "share image");
assert.equal(page.match(/<h1/g)?.length, 1, "one h1 in the served HTML");
const schema = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"];
const faq = schema.find(n => n["@type"] === "FAQPage").mainEntity;
assert.ok(faq.length >= 5, "FAQ schema");
for (const q of faq) {
  assertIncludes(page, `<summary>${q.name}<`, `visible question ${q.name}`);
  assertIncludes(page, `<p>${q.acceptedAnswer.text}</p>`, `visible answer ${q.name}`);
}
for (const m of page.matchAll(/href="#([\w-]+)"/g)) assertIncludes(page, `id="${m[1]}"`, `anchor #${m[1]}`);
assertNotIncludes(page, "unpkg.com", "third-party scripts");

// ——— Medición: nada sale sin permiso ni lleva datos personales ———
const analytics = read("analytics.js");
assertIncludes(analytics, 'if (choice !== "si") return;', "consent gate");
assertIncludes(analytics, 'if (choice === "si") load();', "Analytics loads only after consent");
assertNotIncludes(page, "googletagmanager", "Analytics tag outside consent");
for (const [, body] of index.matchAll(/track\("[a-z_]+", \{([^}]*)\}/g))
  assert.ok(!/nombre|empresa|correo:|celular|mensaje|cargo/.test(body), `personal data in event: ${body}`);

// ——— Component order ———
assertOrder(index, [
  "<Header",
  "<Hero",
  "<Projects",
  "<Methodology",
  "<SilverPartner",
  "<Solutions",
  "<Services",
  "<Products",
  "<ClientsV2",
  "<Nosotros",
  "<Faq",
  "<CtaAndContact",
  "<Footer",
], "Main component order");

// ——— Solution order (strings appear in data) ———
assertOrder(index, [
  'label:"GROW with SAP"',
  'label:"RISE with SAP"',
  'label:"SAP BTP"',
  'label:"Analítica SAP"',
], "Solution order");

// ——— Proyectos primero ———
assertOrder(index, ['<h3>Implementaciones</h3>', '<h3>Migraciones</h3>', 'PROJECTS.map'], "Main project types");
assertOrder(index, ['t:"Upgrade"', 't:"Rollout"', 't:"Optimizaciones"'], "Other project types");
assertOrder(index, ['t:"Proyectos y consultoría SAP"', 't:"Seguridad SAP y Control de Accesos"', 't:"Soporte SAP nivel I y II"', 't:"Fábrica de Soluciones SAP"'], "Service order");
assertIncludes(index, 'const nav = [["Proyectos","proyectos"]', "projects first in nav");
assertNotIncludes(index, "RPA", "RPA (se habla de automatización)");
assert.ok(!/\b(tu|tus|te|contigo)\b/i.test(index), "La landing trata de usted");

// ——— Solution data check (label: format, impl/supp arrays) ———
for (const solution of [
  "GROW with SAP",
  "RISE with SAP",
  "SAP BTP",
  "Analítica SAP",
]) {
  const start = index.indexOf(`label:"${solution}"`);
  assert.ok(start >= 0, `Missing solution ${solution}`);
  const excerpt = index.slice(start, start + 2000);
  assertIncludes(excerpt, "impl:", `${solution} implementation list`);
  assertIncludes(excerpt, "supp:", `${solution} support list`);
}

// ——— No invented claims ———
for (const claim of [
  "98.6%",
  "1.284",
  "98% retención",
  "+90",
  "Operación 24/7",
  "Consultores certificados SAP",
  "SLA garantizados",
]) {
  assertNotIncludes(index, claim, `unvalidated claim ${claim}`);
}
assertNotIncludes(index, "Aliados destacados", "featured client hierarchy");
assertNotIncludes(index, "Y muchos más", "secondary client hierarchy");

// ——— Clients section ———
assertIncludes(index, "Empresas que han confiado en FLAG", "clients section title");
const clientLogos = [...index.slice(index.indexOf("const CLIENTS_ALL"), index.indexOf("function ClientsV2")).matchAll(/\["[^"]+","([a-z]+)"\]/g)].map(m => m[1]);
assert.equal(clientLogos.length, 24, "every client is listed with a logo");
for (const f of clientLogos) assert.ok(existsSync(new URL(`../assets/client-${f}.png`, import.meta.url)), `missing logo: ${f}`);

// ——— GROW with IA ———
const growStart = index.indexOf('label:"GROW with SAP"');
assert.ok(growStart >= 0, "Missing GROW solution");
const growExcerpt = index.slice(growStart, growStart + 800);
assert.ok(
  growExcerpt.includes("inteligencia artificial") ||
  growExcerpt.includes("Inteligencia artificial") ||
  growExcerpt.includes("IA integrada"),
  "GROW must mention inteligencia artificial or IA"
);

// ——— Hero ———
assertIncludes(index, "hero-visual", "hero visual column");

// ——— Contact webhook / form ———
assertIncludes(index, 'const CONTACT_WEBHOOK_URL = "contacto.php";', "contact webhook constant");
const inbox = read("contacto.php").match(/const PARA = "([^"]+)"/)[1];
assertIncludes(index, `mailto:${inbox}`, "form and page use the same inbox");
assertIncludes(index, "fetch(CONTACT_WEBHOOK_URL", "contact form POST");
assertIncludes(index, "if (r.status !== 204) throw", "contact form only succeeds on 204");
assertIncludes(index, 'origen: "Landing Flag Soluciones"', "contact payload origin");
assertIncludes(index, "Gracias por contactarnos. Nuestro equipo revisará su solicitud y se comunicará con usted próximamente.", "success message");

// ——— Contact form fields ———
for (const field of [
  "Nombre",
  "Empresa",
  "Cargo",
  "Correo corporativo",
  "Celular",
  "Solución de interés",
  "Necesidad o mensaje",
]) {
  assertIncludes(index, field, `contact field ${field}`);
}

// ——— Careers page ———
assert.ok(existsSync(careersPath), "Missing trabaja-con-nosotros.html");
assertIncludes(careers, "Trabaja con nosotros", "careers title");
assertIncludes(careers, "Perfil o cargo de interés", "careers profile field");
assertIncludes(careers, "LinkedIn", "careers LinkedIn field");
assertIncludes(careers, "Link de hoja de vida", "careers CV link field");
assertIncludes(index, 'href="trabaja-con-nosotros.html"', "footer careers link");

// ——— CSS tokens (new design) ———
for (const cssToken of [
  "--blue:#1E22AA",
  "--cyan:#74D1EA",
  ".sol-accordion",
  ".sol-acc-card",
  ".hv-main",
  ".hv-float",
  ".modal-overlay",
  ".modal-box",
  ".cl-row",
  ".testi-card",
  ".cta-final",
  ".prod-panel",
  ".scene",
  ".hero-visual",
]) {
  assertIncludes(styles, cssToken, `CSS token ${cssToken}`);
}

console.log("Landing content checks passed");

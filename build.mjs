// node build.mjs — arma la página a partir de app.jsx: compila app.js, deja el texto dentro de
// index.html (Google y las IA lo leen sin ejecutar JavaScript), y genera datos estructurados,
// sitemap.xml, robots.txt y las versiones ?v= de los archivos. El dominio sale del canonical de index.html.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";

const at = p => new URL(p, import.meta.url);
const read = p => readFileSync(at(p), "utf8").replaceAll("\r\n", "\n");
const sha = x => createHash("sha256").update(x).digest("hex");

// Herramientas de armado: versión y huella fijas; no se publican.
async function tool(url, hash) {
  const cache = join(tmpdir(), hash + ".js");
  const code = existsSync(cache) ? readFileSync(cache) : Buffer.from(await (await fetch(url)).arrayBuffer());
  if (sha(code) !== hash) throw new Error("La huella no coincide: " + url);
  writeFileSync(cache, code);
  return code.toString();
}
const [babel, server] = await Promise.all([
  tool("https://unpkg.com/@babel/standalone@7.29.0/babel.min.js", "2623a9e22809915ce789b4461154e277ddce520d5a4320c14d44332a5d0dcea0"),
  tool("https://unpkg.com/react-dom@18.3.1/umd/react-dom-server-legacy.browser.production.min.js", "829b2f17da148d9bc5b635c329b67068e67e4bf7d6a5bb64e49e9e92483deee5"),
]);

const source = read("app.jsx");
const box = vm.createContext({ console });
box.window = box.self = box.globalThis = vm.runInContext("this", box);
vm.runInContext(babel, box);
const js = box.Babel.transform(source, { presets: ["react"], compact: true, comments: false }).code;
const appJs = `/* Generado por build.mjs desde app.jsx: ${sha(source)} */\n${js}\n`;
writeFileSync(at("app.js"), appJs);

vm.runInContext(read("assets/vendor/react-18.3.1.min.js"), box);
vm.runInContext(server, box);
box.document = { getElementById: () => null };
box.ReactDOM = { hydrateRoot: (_, el) => { box.tree = el; } };
vm.runInContext(js + "\n;globalThis.data = { FAQS, SVCS };", box);
const html = box.ReactDOMServer.renderToString(box.tree);

let page = read("index.html");
const site = page.match(/rel="canonical" href="([^"]+)"/)[1];
const description = page.match(/name="description" content="([^"]+)"/)[1];
const org = site + "#empresa";
const schema = { "@context": "https://schema.org", "@graph": [
  { "@type": ["Organization", "ProfessionalService"], "@id": org, name: "FLAG Soluciones", legalName: "Flag Soluciones S.A.S.", taxID: "811.003.463-2",
    url: site, logo: site + "assets/flag-logo.png", image: site + "assets/og-flag.png", description, foundingDate: "1995",
    email: "contacto@flagsoluciones.com", telephone: "+57 604 444 6609",
    address: { "@type": "PostalAddress", streetAddress: "Cra. 42 # 3 Sur-81, Torre 1, Piso 15", addressLocality: "Medellín", addressRegion: "Antioquia", addressCountry: "CO" },
    areaServed: ["Colombia", "Paraguay"].map(name => ({ "@type": "Country", name })),
    knowsAbout: ["SAP S/4HANA", "SAP ECC", "RISE with SAP", "GROW with SAP", "SAP BTP", "SAP Analytics Cloud", "Seguridad SAP y segregación de funciones"],
    sameAs: ["https://co.linkedin.com/company/flag-soluciones", "https://www.facebook.com/people/FlagSoluciones/100063155324379/"],
    hasOfferCatalog: { "@type": "OfferCatalog", name: "Servicios SAP", itemListElement: box.data.SVCS.map(s => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.t, description: s.d, provider: { "@id": org } } })) } },
  { "@type": "WebSite", "@id": site + "#sitio", url: site, name: "FLAG Soluciones", inLanguage: "es-CO", publisher: { "@id": org } },
  { "@type": "FAQPage", "@id": site + "#preguntas", inLanguage: "es-CO", isPartOf: { "@id": site + "#sitio" },
    mainEntity: box.data.FAQS.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
] };

const fill = (name, value) => {
  const re = new RegExp(`<!-- build:${name} -->[\\s\\S]*?<!-- /build:${name} -->`);
  if (!re.test(page)) throw new Error("Falta la marca build:" + name);
  page = page.replace(re, () => `<!-- build:${name} -->${value}<!-- /build:${name} -->`);
};
fill("schema", `<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>`);
fill("app", `<div id="root">${html}</div>`);

const version = { "app.js": appJs, "styles.css": read("styles.css"), "analytics.js": read("analytics.js") };
const stamp = s => s.replace(/((?:app|analytics)\.js|styles\.css)\?v=\w+/g, (_, f) => `${f}?v=${sha(version[f]).slice(0, 8)}`);
const save = (f, s) => writeFileSync(at(f), stamp(s).replaceAll("\n", "\r\n"));
save("index.html", page);
save("trabaja-con-nosotros.html", read("trabaja-con-nosotros.html"));

const today = new Date().toISOString().slice(0, 10);
writeFileSync(at("sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["", "trabaja-con-nosotros.html"].map(p => `  <url><loc>${site}${p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
writeFileSync(at("robots.txt"), `# Buscadores y asistentes de IA pueden leer todo el sitio.\nUser-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);
console.log(`Listo: ${Math.round(html.length / 1024)} KB de contenido en index.html, app.js de ${Math.round(appJs.length / 1024)} KB`);

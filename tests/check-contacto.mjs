// Ejecuta contacto.php con PHP 8.2 en Docker. Los correos se guardan en un archivo del contenedor: no sale ninguno.
// Uso: node tests/check-contacto.mjs   ·   con --abierto deja la página en http://localhost:8099 para probarla a mano.
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const URL_ = "http://localhost:8099/contacto.php", NOMBRE = "flag-contacto-prueba";
const docker = (...a) => execFileSync("docker", a, { encoding: "utf8" });
docker("run", "--rm", "-d", "--name", NOMBRE, "-p", "127.0.0.1:8099:8099", "-v", `${fileURLToPath(new URL("../", import.meta.url))}:/web:ro`,
  "php:8.2-cli-alpine", "php", "-d", "sendmail_path=/bin/sh -c 'test ! -e /tmp/falla && cat > /tmp/correo' --", "-S", "0.0.0.0:8099", "-t", "/web");

const ok = { nombre: "María Ñúñez", empresa: "Café & Cía. S.A.S.", correo: "maria@example.com", cargo: "", celular: "+57 300 000 0000",
  solucion: "RISE with SAP", mensaje: "Línea 1\nLínea 2\n.\nfin", boton: "productos", origen: "Landing Flag Soluciones" };
const envia = async (d, { tipo = "application/json", metodo = "POST" } = {}) =>
  (await fetch(URL_, { method: metodo, headers: { "Content-Type": tipo }, body: metodo === "GET" ? undefined : typeof d === "string" ? d : JSON.stringify(d) })).status;
const correo = () => {
  const [cab, ...resto] = docker("exec", NOMBRE, "cat", "/tmp/correo").replaceAll("\r\n", "\n").split("\n\n");
  const asunto = cab.match(/^Subject: (.*(?:\n[ \t].*)*)/m)[1];
  return { cab, texto: Buffer.from(resto.join(""), "base64").toString("utf8"),
    asunto: asunto.replace(/\?=\s+=\?/g, "?==?").replace(/=\?UTF-8\?B\?([^?]*)\?=/g, (_, b) => Buffer.from(b, "base64").toString("utf8")).replace(/\n[ \t]/g, " ") };
};
const borra = () => docker("exec", NOMBRE, "rm", "-f", "/tmp/correo");
const nada = () => assert.equal(docker("exec", NOMBRE, "sh", "-c", "ls /tmp/correo 2>/dev/null || true").trim(), "", "no debía salir correo");

try {
  for (let i = 0; ; i++) { try { await fetch(URL_); break; } catch (e) { if (i > 40) throw e; await new Promise(r => setTimeout(r, 250)); } }

  assert.equal(await envia(ok), 204, "solicitud válida");
  let m = correo();
  assert.match(m.cab, /^To: contacto@flagsoluciones\.com$/m);
  assert.match(m.cab, /^Reply-To: maria@example\.com$/m);
  assert.equal(m.asunto, "Solicitud de asesoría SAP: Café & Cía. S.A.S.");
  for (const t of ["Nombre: María Ñúñez", "Celular: +57 300 000 0000", "Solución de interés: RISE with SAP", "Línea 1\nLínea 2\n.\nfin", "Enviado desde: productos"]) assert.ok(m.texto.includes(t), t);
  assert.ok(!m.texto.includes("Cargo:"), "los campos vacíos no salen");

  borra();
  assert.equal(await envia({ ...ok, empresa: "X\r\nBcc: otro@example.com", nombre: "Y\r\nCc: otro@example.com" }), 204, "saltos de línea en los datos");
  m = correo();
  assert.ok(!/^(Bcc|Cc):/mi.test(m.cab), "nadie agrega destinatarios");
  assert.equal(m.asunto, "Solicitud de asesoría SAP: X Bcc: otro@example.com");

  borra();
  assert.equal(await envia({ ...ok, empresa: "Compañía Ñ ".repeat(40) }), 204, "empresa muy larga");
  assert.ok(correo().cab.split("\n").every(l => l.length <= 78), "asunto partido en líneas válidas");

  borra();
  assert.equal(await envia({ ...ok, correo: "josé@example.com" }), 204, "correo con tilde: entra sin Reply-To");
  assert.ok(!/^Reply-To/m.test(correo().cab)); borra();

  for (const [d, o, c, t] of [
    [null, { metodo: "GET" }, 405, "abrir la dirección en el navegador"],
    [ok, { tipo: "text/plain" }, 415, "envío desde otra página"],
    ["{", {}, 400, "JSON roto"], ["3", {}, 400, "JSON que no es objeto"],
    [{ ...ok, nombre: ["a"] }, {}, 400, "campo que no es texto"],
    [{ ...ok, nombre: "  " }, {}, 422, "sin nombre"], [{ ...ok, empresa: undefined }, {}, 422, "sin empresa"],
    [{ ...ok, correo: "maria@" }, {}, 422, "correo malo"], [{ ...ok, correo: "a@b.co\r\nBcc: x@y.co" }, {}, 422, "correo con salto"],
    [{ ...ok, mensaje: "a".repeat(21000) }, {}, 413, "mensaje enorme"],
  ]) { assert.equal(await envia(d, o), c, t); nada(); }

  docker("exec", NOMBRE, "touch", "/tmp/falla");
  assert.equal(await envia(ok), 502, "si el servidor no puede enviar, no dice que envió");
  docker("exec", NOMBRE, "rm", "/tmp/falla");
  const log = spawnSync("docker", ["logs", NOMBRE], { encoding: "utf8" }).stderr; // PHP escribe ahí sus avisos
  assert.ok(log.includes("[204]: POST") && !/Warning|Deprecated|Fatal|Notice/.test(log), "PHP sin avisos");
  console.log("Contact endpoint checks passed");
} finally {
  if (!process.argv.includes("--abierto")) docker("stop", "-t", "1", NOMBRE);
}

<?php
// Recibe el formulario de la landing y lo envía por correo. Responde 204 solo si el servidor aceptó el mensaje;
// con cualquier otra respuesta la página ofrece escribir por correo.
// shortcut: usa mail() del servidor. El SPF del dominio solo autoriza a Microsoft 365: si el correo cae en no deseado
// o no llega, enviar con una cuenta autenticada (SMTP).
const PARA = "contacto@flagsoluciones.com";
const DE = "contacto@flagsoluciones.com";
const CAMPOS = ["nombre" => "Nombre", "empresa" => "Empresa", "cargo" => "Cargo", "correo" => "Correo", "celular" => "Celular",
    "solucion" => "Solución de interés", "mensaje" => "Mensaje", "boton" => "Enviado desde"];

function salir(int $codigo): never { http_response_code($codigo); exit; }

if ($_SERVER["REQUEST_METHOD"] !== "POST") { header("Allow: POST"); salir(405); }
// Exigir JSON impide que otra página envíe el formulario desde el navegador de una visita.
if (!str_starts_with($_SERVER["CONTENT_TYPE"] ?? "", "application/json")) salir(415);
$crudo = file_get_contents("php://input", false, null, 0, 20001);
if (strlen($crudo) > 20000) salir(413);
$datos = json_decode($crudo, true);
if (!is_array($datos)) salir(400);

$v = [];
foreach (CAMPOS as $campo => $_) {
    $v[$campo] = $datos[$campo] ?? "";
    if (!is_string($v[$campo])) salir(400);
    $v[$campo] = trim($v[$campo]);
}
// La misma regla de correo que app.jsx: lo que la página acepta, aquí también entra.
if ($v["nombre"] === "" || $v["empresa"] === "" || !preg_match('/^\S+@\S+\.\S+$/D', $v["correo"])) salir(422);

$texto = "";
foreach (CAMPOS as $campo => $rotulo) if ($v[$campo] !== "") $texto .= "$rotulo: {$v[$campo]}\n";

$cabeceras = ["From" => "FLAG Soluciones <" . DE . ">", "MIME-Version" => "1.0",
    "Content-Type" => "text/plain; charset=UTF-8", "Content-Transfer-Encoding" => "base64"];
if (filter_var($v["correo"], FILTER_VALIDATE_EMAIL)) $cabeceras["Reply-To"] = $v["correo"];
$asunto = "Solicitud de asesoría SAP: " . preg_replace('/[\p{Cc}\s]+/u', " ", $v["empresa"]);

salir(mail(PARA, mb_encode_mimeheader($asunto, "UTF-8", "B", "\r\n", strlen("Subject: ")), chunk_split(base64_encode($texto)), $cabeceras, "-f" . DE) ? 204 : 502);

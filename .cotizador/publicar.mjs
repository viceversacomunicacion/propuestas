// Arma el index.html de una propuesta a partir de una cotización del Cotizador Viceversa.
// Uso: node .cotizador/publicar.mjs cotizacion.json config.json
// Escribe <carpeta>/index.html en la raíz del repo y muestra la carpeta usada.
// Debe dar lo mismo que el botón "Descargar index.html" del cotizador (función datos()).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "..");
const [qPath, cfgPath] = process.argv.slice(2);
if (!qPath || !cfgPath) { console.error("Uso: node .cotizador/publicar.mjs cotizacion.json config.json"); process.exit(1); }
const q = JSON.parse(fs.readFileSync(qPath, "utf8"));
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
const TPL = fs.readFileSync(path.join(aqui, q.tipo === "fee" ? "template-fee.html" : "template.html"), "utf8");

const slugify = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const val = s => { s = String(s ?? "").trim(); if (/^(s[ií]|✓|incluido|incluida)$/i.test(s)) return true; if (!s || /^no$/i.test(s)) return false; return s; };

const primeroMesQueViene = () => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 1); return d.toISOString().slice(0, 10); };
function datosFee(q) {
  return { servicio: q.servicio, cliente: q.cliente, numero: q.numero, fecha: q.fecha, validezDias: +q.validezDias || 15,
    inicio: q.inicio || primeroMesQueViene(), fin: q.fin || "", meses: +q.meses || 1, contacto: cfg.contacto,
    intro: q.intro, frentesTitulo: q.frentesTitulo, frentesBajada: q.frentesBajada, frentes: q.frentes || [], objetivos: q.objetivos || [],
    roles: (q.rolesFee || []).map(r => ({ rol: r.rol, detalle: r.detalle, horasMes: +r.horasMes || 0, valorHora: +r.valorHora || 0 })),
    notaPrecios: q.notaPrecios, masIva: q.masIva !== false, feeTexto: q.feeTexto, proceso: q.proceso || [], faq: q.faq || [],
    portfolio: /^https:\/\//.test(q.portfolio || "") ? q.portfolio : "", condiciones: q.condiciones || [], cierre: q.cierre };
}
function datos(q) {
  if (q.tipo === "fee") return datosFee(q);
  const e = q.estrategia || {}, c = q.consultoria || {}, pagos = (e.pagos || []).map(n => +n || 0).filter(n => n > 0);
  const filas = q.filas || [], planes = q.planes || [];
  return { servicio: q.servicio, cliente: q.cliente, fecha: q.fecha, validezDias: +q.validezDias || 15, contacto: cfg.contacto,
    intro: q.intro, objetivos: q.objetivos || [],
    estrategia: e.activa ? { titulo: e.titulo, bajada: e.bajada, duracion: e.duracion, precioTotal: pagos.reduce((s, n) => s + n, 0), pagos, pagosTexto: e.pagosTexto, items: e.items || [] } : { items: [] },
    planesEtiqueta: q.planesEtiqueta, planesTitulo: q.planesTitulo, planesIntro: q.planesIntro,
    filas: filas.map((f, i) => ({ clave: "f" + i, etiqueta: f.etiqueta })),
    planes: planes.map((p, j) => ({ id: "abcd"[j], nombre: p.nombre, bajada: p.bajada, precio: +p.precio || 0, recomendado: !!p.recomendado,
      valores: Object.fromEntries(filas.map((f, i) => ["f" + i, val(f.valores?.[j])])) })),
    notaPrecios: q.notaPrecios,
    opcional: c.activa ? { titulo: c.titulo, bajada: c.bajada, precioHora: +c.precioHora || 0, ejemplo: c.ejemplo, items: c.items || [] } : { titulo: "" },
    proceso: q.proceso || [], equipo: q.equipo || [], condiciones: q.condiciones || [], cierre: q.cierre };
}

const carpeta = slugify(q.carpeta || q.cliente);
if (!carpeta || carpeta.startsWith(".")) { console.error("La cotización no tiene carpeta ni cliente"); process.exit(1); }
const json = JSON.stringify(datos(q), null, 2).replace(/</g, "\\u003c");
const html = TPL.replace("/*__PROPUESTA__*/", () => "const PROPUESTA = " + json + ";");
fs.mkdirSync(path.join(raiz, carpeta), { recursive: true });
fs.writeFileSync(path.join(raiz, carpeta, "index.html"), html);
console.log(carpeta);

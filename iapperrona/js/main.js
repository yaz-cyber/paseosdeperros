const urlApi = window.location.protocol === "file:" ? "http://127.0.0.1:8000" : window.location.origin;
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const slides = [...document.querySelectorAll(".slide")];
const dots = [...document.querySelectorAll(".slider-dots button")];
let currentSlide = 0;
let slideTimer;
let touchStart = 0;
let paseadorEditar = null;
let mascotaEditar = null;
let citaEditar = null;

function updateHeader() { header.classList.toggle("scrolled", window.scrollY > 24); }
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();
menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!open));
  menuButton.setAttribute("aria-label", open ? "Abrir menú" : "Cerrar menú");
  navLinks.classList.toggle("open", !open);
});
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Abrir menú");
  navLinks.classList.remove("open");
}));
function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle("active", i === currentSlide));
  dots.forEach((dot, i) => { dot.classList.toggle("active", i === currentSlide); if (i === currentSlide) dot.setAttribute("aria-current", "true"); else dot.removeAttribute("aria-current"); });
}
function startSlider() { clearInterval(slideTimer); slideTimer = setInterval(() => showSlide(currentSlide + 1), 6000); }
document.querySelector(".prev").addEventListener("click", () => { showSlide(currentSlide - 1); startSlider(); });
document.querySelector(".next").addEventListener("click", () => { showSlide(currentSlide + 1); startSlider(); });
dots.forEach((dot, i) => dot.addEventListener("click", () => { showSlide(i); startSlider(); }));
document.querySelector(".hero").addEventListener("touchstart", event => { touchStart = event.changedTouches[0].screenX; }, { passive: true });
document.querySelector(".hero").addEventListener("touchend", event => { const delta = event.changedTouches[0].screenX - touchStart; if (Math.abs(delta) > 45) showSlide(currentSlide + (delta < 0 ? 1 : -1)); startSlider(); }, { passive: true });
startSlider();
const faqItems = [...document.querySelectorAll(".faq-list details")];
faqItems.forEach(item => item.addEventListener("toggle", () => { if (item.open) faqItems.forEach(other => { if (other !== item) other.open = false; }); }));
document.querySelectorAll(".tilt").forEach(card => {
  card.addEventListener("pointermove", event => { if (event.pointerType === "touch") return; const box = card.getBoundingClientRect(); const x = (event.clientX - box.left) / box.width; const y = (event.clientY - box.top) / box.height; card.style.transform = `perspective(900px) rotateX(${(0.5-y)*8}deg) rotateY(${(x-0.5)*8}deg) translateY(-4px)`; });
  card.addEventListener("pointerleave", () => { card.style.transform = "perspective(900px) rotateX(0) rotateY(0) translateY(0)"; });
});
document.querySelector("#year").textContent = new Date().getFullYear();
const fecha = document.querySelector("#citaFecha");
const hoy = new Date();
fecha.min = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

function mostrarMensaje(mensaje, error = false) {
  ["#mensajeApi", "#mensajeRegistros"].forEach(selector => {
    const elemento = document.querySelector(selector);
    elemento.textContent = mensaje;
    elemento.classList.toggle("is-error", error);
  });
}
async function solicitar(url, opciones = {}) {
  const respuesta = await fetch(url, opciones);
  const resultado = await respuesta.json();
  if (!respuesta.ok) throw new Error(resultado.detail || "No se pudo completar la solicitud");
  return resultado;
}
function botonesRegistro(id) {
  return `<div class="record-actions"><button type="button" data-accion="editar" data-id="${id}">Editar</button><button type="button" data-accion="borrar" data-id="${id}">Borrar</button></div>`;
}
async function consultarPaseadores() {
  const paseadores = await solicitar(urlApi + "/paseadores");
  let tarjetas = "";
  let opciones = '<option value="">Seleccione un paseador</option>';
  for (const p of paseadores) {
    tarjetas += `<article class="record-card"><b>${p.nombre}</b><span>${p.zona} · ${p.telefono} · $${p.precio}</span>${botonesRegistro(p.id)}</article>`;
    opciones += `<option value="${p.id}">${p.nombre} — $${p.precio}</option>`;
  }
  document.querySelector("#paseadores").innerHTML = tarjetas || '<p class="empty-state">Aún no hay paseadores.</p>';
  document.querySelector("#citaPaseador").innerHTML = opciones;
}
async function consultarMascotas() {
  const mascotas = await solicitar(urlApi + "/mascotas");
  let tarjetas = "";
  let opciones = '<option value="">Seleccione una mascota</option>';
  for (const m of mascotas) {
    tarjetas += `<article class="record-card"><b>${m.nombre}</b><span>${m.raza} · ${m.edad} años · Dueño: ${m.dueno}</span>${botonesRegistro(m.id)}</article>`;
    opciones += `<option value="${m.id}">${m.nombre} — ${m.dueno}</option>`;
  }
  document.querySelector("#mascotas").innerHTML = tarjetas || '<p class="empty-state">Aún no hay mascotas.</p>';
  document.querySelector("#citaMascota").innerHTML = opciones;
}
async function consultarCitas() {
  const citas = await solicitar(urlApi + "/citas");
  let tarjetas = "";
  for (const c of citas) {
    tarjetas += `<article class="record-card"><b>${c.mascota} con ${c.paseador}</b><span>${c.fecha} · ${c.hora} · ${c.estado}</span><span>Pago: ${c.forma_pago}</span>${botonesRegistro(c.id)}</article>`;
  }
  document.querySelector("#citas").innerHTML = tarjetas || '<p class="empty-state">Aún no hay citas.</p>';
}
async function consultar() {
  try { await Promise.all([consultarPaseadores(), consultarMascotas(), consultarCitas()]); }
  catch (error) { mostrarMensaje("No se pudo conectar con la API. Abre el sitio desde el servidor de IApperrona.", true); }
}
async function guardarPaseador() {
  const datos = { nombre: document.querySelector("#paseadorNombre").value, telefono: document.querySelector("#paseadorTelefono").value, zona: document.querySelector("#paseadorZona").value, precio: Number(document.querySelector("#paseadorPrecio").value) };
  try {
    await solicitar(urlApi + "/paseadores" + (paseadorEditar ? "/" + paseadorEditar : ""), { method: paseadorEditar ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) });
    document.querySelector("#formPaseador").reset(); document.querySelector("#btnPaseador").textContent = "Guardar paseador"; paseadorEditar = null; mostrarMensaje("Paseador guardado."); await consultar();
  } catch (error) { mostrarMensaje(error.message, true); }
}
async function editarPaseador(id) {
  try { const p = await solicitar(urlApi + "/paseadores/" + id); document.querySelector("#paseadorNombre").value = p.nombre; document.querySelector("#paseadorTelefono").value = p.telefono; document.querySelector("#paseadorZona").value = p.zona; document.querySelector("#paseadorPrecio").value = p.precio; document.querySelector("#btnPaseador").textContent = "Actualizar paseador"; paseadorEditar = id; document.querySelector("#formPaseador").scrollIntoView({ behavior: "smooth", block: "center" }); }
  catch (error) { mostrarMensaje(error.message, true); }
}
async function borrarPaseador(id) {
  if (!confirm("¿Eliminar este paseador? Sus citas también se eliminarán.")) return;
  try { await solicitar(urlApi + "/paseadores/" + id, { method: "DELETE" }); mostrarMensaje("Paseador eliminado."); await consultar(); }
  catch (error) { mostrarMensaje(error.message, true); }
}
async function guardarMascota() {
  const datos = { nombre: document.querySelector("#mascotaNombre").value, raza: document.querySelector("#mascotaRaza").value, edad: Number(document.querySelector("#mascotaEdad").value), dueno: document.querySelector("#mascotaDueno").value };
  try {
    await solicitar(urlApi + "/mascotas" + (mascotaEditar ? "/" + mascotaEditar : ""), { method: mascotaEditar ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) });
    document.querySelector("#formMascota").reset(); document.querySelector("#btnMascota").textContent = "Guardar mascota"; mascotaEditar = null; mostrarMensaje("Mascota guardada."); await consultar();
  } catch (error) { mostrarMensaje(error.message, true); }
}
async function editarMascota(id) {
  try { const m = await solicitar(urlApi + "/mascotas/" + id); document.querySelector("#mascotaNombre").value = m.nombre; document.querySelector("#mascotaRaza").value = m.raza; document.querySelector("#mascotaEdad").value = m.edad; document.querySelector("#mascotaDueno").value = m.dueno; document.querySelector("#btnMascota").textContent = "Actualizar mascota"; mascotaEditar = id; document.querySelector("#formMascota").scrollIntoView({ behavior: "smooth", block: "center" }); }
  catch (error) { mostrarMensaje(error.message, true); }
}
async function borrarMascota(id) {
  if (!confirm("¿Eliminar esta mascota? Sus citas también se eliminarán.")) return;
  try { await solicitar(urlApi + "/mascotas/" + id, { method: "DELETE" }); mostrarMensaje("Mascota eliminada."); await consultar(); }
  catch (error) { mostrarMensaje(error.message, true); }
}
async function guardarCita() {
  const datos = { mascota_id: Number(document.querySelector("#citaMascota").value), paseador_id: Number(document.querySelector("#citaPaseador").value), fecha: document.querySelector("#citaFecha").value, hora: document.querySelector("#citaHora").value, forma_pago: document.querySelector("#citaFormaPago").value };
  try {
    await solicitar(urlApi + "/citas" + (citaEditar ? "/" + citaEditar : ""), { method: citaEditar ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) });
    document.querySelector("#formCita").reset(); document.querySelector("#btnCita").textContent = "Agendar cita"; citaEditar = null; mostrarMensaje("Cita guardada."); await consultar();
  } catch (error) { mostrarMensaje(error.message, true); }
}
async function editarCita(id) {
  try { const c = await solicitar(urlApi + "/citas/" + id); document.querySelector("#citaMascota").value = c.mascota_id; document.querySelector("#citaPaseador").value = c.paseador_id; document.querySelector("#citaFecha").value = c.fecha; document.querySelector("#citaHora").value = c.hora; document.querySelector("#citaFormaPago").value = c.forma_pago; document.querySelector("#btnCita").textContent = "Actualizar cita"; citaEditar = id; document.querySelector("#formCita").scrollIntoView({ behavior: "smooth", block: "center" }); }
  catch (error) { mostrarMensaje(error.message, true); }
}
async function borrarCita(id) {
  if (!confirm("¿Eliminar esta cita?")) return;
  try { await solicitar(urlApi + "/citas/" + id, { method: "DELETE" }); mostrarMensaje("Cita eliminada."); await consultar(); }
  catch (error) { mostrarMensaje(error.message, true); }
}
document.querySelector("#formPaseador").addEventListener("submit", event => { event.preventDefault(); guardarPaseador(); });
document.querySelector("#formMascota").addEventListener("submit", event => { event.preventDefault(); guardarMascota(); });
document.querySelector("#formCita").addEventListener("submit", event => { event.preventDefault(); guardarCita(); });
for (const lista of ["#paseadores", "#mascotas", "#citas"]) document.querySelector(lista).addEventListener("click", event => {
  const { accion, id } = event.target.dataset;
  if (accion === "editar" && lista === "#paseadores") editarPaseador(id);
  if (accion === "borrar" && lista === "#paseadores") borrarPaseador(id);
  if (accion === "editar" && lista === "#mascotas") editarMascota(id);
  if (accion === "borrar" && lista === "#mascotas") borrarMascota(id);
  if (accion === "editar" && lista === "#citas") editarCita(id);
  if (accion === "borrar" && lista === "#citas") borrarCita(id);
});
consultar();


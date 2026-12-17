// productos.js — catálogo, búsqueda AJAX, detalles + contacto
let productos = [];
let categoriaActiva = "Todas";

const grid = document.getElementById("grid");
const buscador = document.getElementById("buscador");
const filtros = document.getElementById("filtros");

// AJAX: se carga el JSON con fetch sin recargar la página
async function cargarProductos(q = "") {
  const res = await fetch("data/productos.json");
  productos = await res.json();
  pintar();
}

function pintarFiltros() {
  const cats = ["Todas", ...new Set(productos.map((p) => p.categoria))];
  filtros.innerHTML = cats.map((c) => `<button class="chip ${c === categoriaActiva ? "activo" : ""}" data-cat="${c}">${c}</button>`).join("");
  filtros.querySelectorAll(".chip").forEach((b) => (b.onclick = () => { categoriaActiva = b.dataset.cat; pintar(); }));
}

function pintar() {
  const q = buscador.value.trim().toLowerCase();
  const lista = productos.filter((p) =>
    (categoriaActiva === "Todas" || p.categoria === categoriaActiva) &&
    (p.nombre + p.marca + p.categoria + p.familia + p.notas + p.descripcion).toLowerCase().includes(q));
  pintarFiltros();
  grid.innerHTML = lista.length
    ? lista.map((p) => `
      <article class="card">
        <span class="tag">${p.categoria}</span>
        <h3>${p.nombre}</h3>
        <p class="desc">${p.descripcion}</p>
        <p class="precio">${dinero(p.precio)}</p>
        <div class="acciones">
          <button class="btn sec" onclick="verDetalles(${p.id})">Ver detalles</button>
          <button class="btn" onclick="agregarAlCarrito(${p.id})">Agregar</button>
        </div>
      </article>`).join("")
    : `<p class="vacio">No se encontraron productos.</p>`;
}

// Modal de detalles (8 características) + formulario de contacto
function verDetalles(id) {
  const p = productos.find((x) => x.id === id);
  document.getElementById("detalleTitulo").textContent = p.nombre;
  const caract = [["Marca", p.marca], ["Categoría", p.categoria], ["Presentación", p.presentacion], ["Concentración", p.concentracion],
    ["Familia olfativa", p.familia], ["Notas", p.notas], ["Duración", p.duracion], ["Stock", p.stock + " pzas"]];
  document.getElementById("detalleLista").innerHTML = caract.map(([k, v]) => `<li><b>${k}:</b> ${v}</li>`).join("");
  document.getElementById("detallePrecio").textContent = dinero(p.precio);
  // mensaje automático según el artículo
  document.getElementById("cMensaje").value = `Hola, me interesa el artículo "${p.nombre}" (${p.presentacion}). ¿Me pueden enviar más información?`;
  document.getElementById("modal").classList.add("abierto");
}
function cerrarModal() { document.getElementById("modal").classList.remove("abierto"); }

// Formulario de contacto
document.getElementById("formContacto").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  const nombre = f.cNombre.value.trim(), email = f.cEmail.value.trim(), mensaje = f.cMensaje.value.trim();
  if (!nombre || !email || !mensaje) return aviso("Todos los campos son obligatorios", "error");
  if (!emailValido(email)) return aviso("Correo electrónico no válido", "error");
  await DB.agregar("mensajes", { nombre, email, mensaje, fecha: new Date().toISOString() });
  aviso("Mensaje enviado correctamente");
  f.reset();
  cerrarModal();
});

// Carrito
async function agregarAlCarrito(id) {
  const usuario = Sesion.get() || "invitado";
  const key = `${usuario}:${id}`;
  const existente = await DB.obtener("carrito", key);
  const p = productos.find((x) => x.id === id);
  await DB.guardar("carrito", { key, usuario, id, nombre: p.nombre, precio: p.precio, cantidad: existente ? existente.cantidad + 1 : 1 });
  aviso("Agregado al carrito");
  actualizarBadge();
}

buscador.addEventListener("input", pintar);
document.getElementById("cerrarModal").onclick = cerrarModal;
cargarProductos();

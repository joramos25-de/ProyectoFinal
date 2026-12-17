// db.js — IndexedDB + utilidades compartidas
const DB_NAME = "CoolCenterDB";
const DB_VERSION = 1;

function abrirDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("usuarios")) {
        db.createObjectStore("usuarios", { keyPath: "email" });
      }
      if (!db.objectStoreNames.contains("carrito")) {
        const s = db.createObjectStore("carrito", { keyPath: "key" });
        s.createIndex("usuario", "usuario", { unique: false });
      }
      if (!db.objectStoreNames.contains("mensajes")) {
        db.createObjectStore("mensajes", { keyPath: "id", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(store, modo, fn) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, modo);
    const s = t.objectStore(store);
    const r = fn(s);
    t.oncomplete = () => resolve(r && r.result !== undefined ? r.result : undefined);
    t.onerror = () => reject(t.error);
  });
}

const DB = {
  agregar: (store, obj) => tx(store, "readwrite", (s) => s.add(obj)),
  guardar: (store, obj) => tx(store, "readwrite", (s) => s.put(obj)),
  obtener: (store, key) => tx(store, "readonly", (s) => s.get(key)),
  borrar: (store, key) => tx(store, "readwrite", (s) => s.delete(key)),
  todos: (store) => tx(store, "readonly", (s) => s.getAll()),
};

// Hash SHA-256 de la contraseña (requiere localhost o https)
async function hashPassword(texto) {
  const data = new TextEncoder().encode(texto);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Sesión
const Sesion = {
  get: () => localStorage.getItem("cc_usuario"),
  set: (email) => localStorage.setItem("cc_usuario", email),
  salir: () => localStorage.removeItem("cc_usuario"),
};

// Toast
function aviso(texto, tipo = "ok") {
  Toastify({
    text: texto,
    duration: 2500,
    gravity: "top",
    position: "right",
    style: { background: tipo === "ok" ? "linear-gradient(90deg,#8b4a6b,#b8860b)" : "linear-gradient(90deg,#dc2626,#ef4444)" },
  }).showToast();
}

const emailValido = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const dinero = (n) => n.toLocaleString("es-MX", { style: "currency", currency: "MXN" });

// Barra de navegación (se pinta en todas las páginas)
function pintarNav() {
  const nav = document.getElementById("nav");
  if (!nav) return;
  const email = Sesion.get();
  nav.innerHTML = `
    <a class="logo" href="index.html">✦ Cool Center</a>
    <div class="links">
      <a href="index.html#inventario">Ver inventario</a>
      <a href="index.html#contacto">Contacto</a>
      <a href="carrito.html">🛒 Carrito <span id="badge" class="badge">0</span></a>
      ${email
        ? `<span class="user">${email}</span><a href="#" id="salir">Salir</a>`
        : `<a href="login.html">Login</a><a href="registro.html">Registro</a>`}
    </div>`;
  const salir = document.getElementById("salir");
  if (salir) salir.onclick = (e) => { e.preventDefault(); Sesion.salir(); location.href = "login.html"; };
  actualizarBadge();
}

async function actualizarBadge() {
  const b = document.getElementById("badge");
  if (!b) return;
  const items = await itemsCarrito();
  b.textContent = items.reduce((a, i) => a + i.cantidad, 0);
}

async function itemsCarrito() {
  const usuario = Sesion.get() || "invitado";
  const todos = await DB.todos("carrito");
  return todos.filter((i) => i.usuario === usuario);
}

document.addEventListener("DOMContentLoaded", pintarNav);

// auth.js — Registro y Login
const formRegistro = document.getElementById("formRegistro");
const formLogin = document.getElementById("formLogin");

function mostrarError(id, msg) { const el = document.getElementById(id); if (el) el.textContent = msg; }

if (formRegistro) {
  formRegistro.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nombre = formRegistro.nombre.value.trim();
    const apellidos = formRegistro.apellidos.value.trim();
    const email = formRegistro.email.value.trim().toLowerCase();
    const telefono = formRegistro.telefono.value.trim();
    const password = formRegistro.password.value;

    if (!nombre || !apellidos || !email || !telefono || !password) return mostrarError("error", "Todos los campos son obligatorios.");
    if (!emailValido(email)) return mostrarError("error", "Ingresa un correo electrónico válido.");
    if (password.length < 6) return mostrarError("error", "La contraseña debe tener al menos 6 caracteres.");
    if (await DB.obtener("usuarios", email)) return mostrarError("error", "Ese correo ya está registrado.");

    await DB.agregar("usuarios", { nombre, apellidos, email, telefono, password: await hashPassword(password) });
    mostrarError("error", "");
    Toastify({ text: "Registro exitoso", duration: 1800, gravity: "top", position: "right",
      style: { background: "linear-gradient(90deg,#8b4a6b,#b8860b)" } }).showToast();
    setTimeout(() => (location.href = "login.html"), 1900);
  });
}

if (formLogin) {
  formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = formLogin.email.value.trim().toLowerCase();
    const password = formLogin.password.value;

    if (!email || !password) return mostrarError("error", "Todos los campos son obligatorios.");
    if (!emailValido(email)) return mostrarError("error", "Ingresa un correo electrónico válido.");

    const user = await DB.obtener("usuarios", email);
    if (!user || user.password !== (await hashPassword(password))) {
      return mostrarError("error", "Usuario o contraseña incorrectos.");
    }
    Sesion.set(email);
    location.href = "index.html";
  });
}

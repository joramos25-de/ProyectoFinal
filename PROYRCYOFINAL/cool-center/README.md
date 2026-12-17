# Cool Center — Perfumería en línea

Proyecto final · Desarrollo Web del Lado del Cliente · UAS Facultad de Informática Culiacán

Perfumería en línea con 20 fragancias, accesorios y sets.

## Cómo correrlo
Debe abrirse con un servidor local (no doble clic al HTML), porque usa `fetch` y `crypto.subtle`:
- VS Code → extensión **Live Server** → clic derecho en `index.html` → *Open with Live Server*
- o en la terminal: `npx serve` / `python -m http.server 5500`

## Estructura
```
cool-center/
├── index.html        Página principal: inventario, búsqueda AJAX, contacto
├── registro.html     Registro (Toastify + redirección a login)
├── login.html        Login contra IndexedDB
├── carrito.html      Carrito: editar cantidad, quitar, vaciar
├── css/styles.css
├── data/productos.json   20 productos con 8+ características
└── js/
    ├── db.js         IndexedDB, hash SHA-256, sesión, navbar, toast
    ├── auth.js       Lógica de registro y login
    ├── productos.js  Catálogo, filtros, búsqueda, detalles, contacto
    └── carrito.js    Lógica del carrito
```

## Cumplimiento de requisitos
| Requisito | Dónde |
|---|---|
| ~20 productos + detalles (8 características) | `data/productos.json`, `verDetalles()` |
| "Ver detalles" → contacto con mensaje automático | `productos.js` |
| Registro con Toastify → login | `auth.js` |
| Login con IndexedDB, error si inválido | `auth.js` |
| Campos obligatorios, email válido, password cifrado | `auth.js` (SHA-256) |
| Agregar / editar / cancelar en carrito | `productos.js`, `carrito.js` |
| Búsqueda AJAX en tiempo real | `fetch` + evento `input` |
| IndexedDB | `js/db.js` (usuarios, carrito, mensajes) |

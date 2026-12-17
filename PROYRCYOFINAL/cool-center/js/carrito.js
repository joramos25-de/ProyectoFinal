// carrito.js — ver, editar cantidad, eliminar y vaciar
const cont = document.getElementById("carrito");

async function pintarCarrito() {
  const items = await itemsCarrito();
  if (!items.length) {
    cont.innerHTML = `<p class="vacio">Tu carrito está vacío. <a href="index.html#inventario">Ver inventario</a></p>`;
    return actualizarBadge();
  }
  const total = items.reduce((a, i) => a + i.precio * i.cantidad, 0);
  cont.innerHTML = `
    <table class="tabla">
      <thead><tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr></thead>
      <tbody>${items.map((i) => `
        <tr>
          <td>${i.nombre}</td>
          <td>${dinero(i.precio)}</td>
          <td class="cant">
            <button onclick="cambiar('${i.key}',-1)">−</button>
            <span>${i.cantidad}</span>
            <button onclick="cambiar('${i.key}',1)">+</button>
          </td>
          <td>${dinero(i.precio * i.cantidad)}</td>
          <td><button class="btn peligro" onclick="quitar('${i.key}')">Quitar</button></td>
        </tr>`).join("")}
      </tbody>
    </table>
    <div class="total">Total: <b>${dinero(total)}</b></div>
    <div class="acciones">
      <button class="btn sec" onclick="vaciar()">Vaciar carrito</button>
      <button class="btn" onclick="aviso('Página de pagos opcional: aquí iría el checkout')">Pagar</button>
    </div>`;
  actualizarBadge();
}

async function cambiar(key, delta) {
  const item = await DB.obtener("carrito", key);
  item.cantidad += delta;
  if (item.cantidad < 1) return quitar(key);
  await DB.guardar("carrito", item);
  pintarCarrito();
}
async function quitar(key) { await DB.borrar("carrito", key); aviso("Producto eliminado"); pintarCarrito(); }
async function vaciar() { for (const i of await itemsCarrito()) await DB.borrar("carrito", i.key); pintarCarrito(); }

pintarCarrito();

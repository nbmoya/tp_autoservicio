const contenedorProductos = document.getElementById("contenedor-productos");
const urlBase = "http://localhost:8080/api/products";

document.addEventListener("DOMContentLoaded", obtenerProductos);

async function obtenerProductos() {
    try {
        const response = await fetch(`${urlBase}?admin=true`);
        const data = await response.json();

        if (response.ok) {
            renderizarProductos(data.payload);
        } else {
            contenedorProductos.innerHTML = `<p class="mensaje mensaje-error">Error al obtener productos: ${data.message}</p>`;
        }
    } catch (error) {
        console.error("Error al obtener productos:", error);
        contenedorProductos.innerHTML = `<p class="mensaje mensaje-error">Error de red al conectar con el servidor.</p>`;
    }
}

function renderizarProductos(productos) {
    if (!productos || productos.length === 0) {
        contenedorProductos.innerHTML = "<h3 class='mensaje'>No hay productos cargados en la base de datos aun.</h3>";
        return;
    }

    let html = `<div class="productos-grid">`;

    productos.forEach(producto => {
        const botonHTML = producto.activo 
            ? `<button class="btn-action btn-desactivar" onclick="cambiarEstado(${producto.id}, true)">Desactivar</button>`
            : `<button class="btn-action btn-activar" onclick="cambiarEstado(${producto.id}, false)">Activar</button>`;

        html += `
            <div class="card-producto">
                <img src="${producto.imagen}" alt="${producto.nombre}">
                <h4 class="nombre-producto">${producto.nombre}</h4>
                <p class="precio-producto">$${parseFloat(producto.precio).toLocaleString('es-AR')}</p>
                <p class="meta-info">Categoria: ${producto.categoria}</p>
                <p class="meta-info">ID Producto: <strong>${producto.id}</strong></p>
                <p class="meta-info" style="margin-bottom: 15px;">
                    Estado: ${producto.activo 
                        ? '<span class="status-activo">Activo</span>' 
                        : '<span class="status-inactivo">Inactivo (Baja)</span>'}
                </p>
                ${botonHTML}
            </div>
        `;
    });

    html += "</div>";
    contenedorProductos.innerHTML = html;
}

async function cambiarEstado(id, esActivo) {
    const accion = esActivo ? "desactivar" : "activar";
    
    const confirmar = confirm(`¿Estas seguro de que deseas ${accion} este producto?`);
    if (!confirmar) return;

    try {
        const url = esActivo ? `${urlBase}/${id}` : `${urlBase}/reactivar/${id}`;
        const metodo = esActivo ? "DELETE" : "PUT";

        const response = await fetch(url, { method: metodo });
        const data = await response.json();

        if (response.ok) {
            alert(`Producto ${esActivo ? "desactivado" : "activado"} correctamente.`);
            await obtenerProductos(); 
        } else {
            alert(`Error: ${data.message}`);
        }
    } catch (error) {
        console.error("Error al cambiar de estado:", error);
        alert("Error de red al intentar actualizar el estado del producto.");
    }
}

window.cambiarEstado = cambiarEstado;
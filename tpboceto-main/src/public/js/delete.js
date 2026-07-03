const contenedorProductos = document.getElementById("contenedor-productos");
const getProductForm = document.getElementById("getProduct");
const urlBase = "http://localhost:8080/api/products";

function mostrarMensaje(type, message) {
    contenedorProductos.innerHTML = `
        <p class="mensaje mensaje-${type}">${message}</p>
    `;
}

if (getProductForm) {
    getProductForm.addEventListener("submit", async event => {
        event.preventDefault();
        const id = document.getElementById("id").value;
        
        if (!id) {
            mostrarMensaje("error", "Por favor, ingrese un ID valido.");
            return;
        }
        
        try {
            const response = await fetch(`${urlBase}/${id}`);
            const data = await response.json();
            
            if (response.ok) {
                const producto = data.payload;
                renderizarProductoParaEliminar(producto);
            } else {
                mostrarMensaje("error", data.message || "Producto no encontrado.");
            }
        } catch (error) {
            console.error("Error al buscar producto:", error);
            mostrarMensaje("error", "Error de red al intentar buscar el producto.");
        }
    });
}

function renderizarProductoParaEliminar(producto) {
    contenedorProductos.innerHTML = `
        <div class="detail-confirm-card">
            <h3>Confirmacion de Baja Logica</h3>
            <p><strong>ID:</strong> ${producto.id}</p>
            <p><strong>Nombre:</strong> ${producto.nombre}</p>
            <p><strong>Precio:</strong> $${parseFloat(producto.precio).toLocaleString('es-AR')}</p>
            <p><strong>Categoria:</strong> ${producto.categoria}</p>
            <p><strong>Estado:</strong> ${producto.activo ? '<span class="status-activo">Activo</span>' : '<span class="status-inactivo">Inactivo (Baja)</span>'}</p>
            
            <button id="btn-eliminar-confirmar" class="btn-delete-confirm">
                Confirmar Baja Logica (Eliminar)
            </button>
        </div>
    `;

    document.getElementById("btn-eliminar-confirmar").addEventListener("click", () => {
        const confirmar = confirm(`¿Estas seguro de desactivar el producto "${producto.nombre}"?`);
        if (confirmar) {
            eliminarProducto(producto.id);
        }
    });
}

async function eliminarProducto(id) {
    try {
        const response = await fetch(`${urlBase}/${id}`, { 
            method: "DELETE" 
        });
        const data = await response.json();

        if (response.ok) {
            mostrarMensaje("exito", data.message || "Producto desactivado");
        } else {
            mostrarMensaje("error", data.message || "No se pudo realizar la operacion.");
        }
    } catch (error) {
        console.error("Error al eliminar producto:", error);
        mostrarMensaje("error", "Error de red al intentar eliminar el producto.");
    }
}

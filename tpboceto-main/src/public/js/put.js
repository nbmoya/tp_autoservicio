const getProductForm = document.getElementById("getProduct-form");
const contenedorForm = document.getElementById("contenedor-form");
const contenedorProductos = document.getElementById("contenedor-productos");
const urlBase = "http://localhost:8080/api/products";

// ------------------------------------------------------------------
// 1. FUNCIONES DE MENSAJES
// ------------------------------------------------------------------
function mostrarMensaje(type, message, contenedor = contenedorProductos) {
    contenedor.innerHTML = `<p class="mensaje mensaje-${type}">${message}</p>`;
}

function mostrarListaErrores(array, contenedor = contenedorForm) {
    let htmlErrores = "";
    array.forEach(error => {
        htmlErrores += `<p class="mensaje mensaje-error">${error}</p>`;
    });
    contenedor.innerHTML = htmlErrores;
}

// ------------------------------------------------------------------
// 2. VALIDACIÓN SEPARADA
// ------------------------------------------------------------------
function validarFormulario(data) {
    const errores = [];
    
    if (!data.nombre || data.nombre.trim().length < 2) {
        errores.push("El nombre debe tener al menos 2 caracteres");
    }
    
    if (!data.precio || isNaN(data.precio) || Number(data.precio) <= 0) {
        errores.push("El precio debe ser un número mayor a 0");
    }
    
    if (!data.categoria || data.categoria.trim() === "") {
        errores.push("Debe seleccionar una categoría");
    }
    
    if (!data.imagen || data.imagen.trim() === "") {
        errores.push("Debe incluirse una URL de imagen");
    }
    
    return errores;
}

// ------------------------------------------------------------------
// 3. BUSCAR PRODUCTO
// ------------------------------------------------------------------
if (getProductForm) {
    getProductForm.addEventListener("submit", async event => {
        event.preventDefault();
        
        const id = document.getElementById("id").value.trim();

        if (!id) {
            mostrarMensaje("error", "Por favor, ingrese un ID válido.");
            return;
        }

        try {
            const response = await fetch(`${urlBase}/${id}`);
            const data = await response.json();

            // optimizacion: evaluamos si el servidor no respondió un OK
            if (!response.ok) {
                mostrarMensaje("error", data.message || "Producto no encontrado.");
                contenedorForm.innerHTML = "";
                return;
            }

            const producto = data.payload;
            renderizarFormularioEdicion(producto);

        } catch (error) {
            console.error("Error al buscar producto:", error);
            mostrarMensaje("error", "Error de red al buscar el producto.");
        }
    });
}

// ------------------------------------------------------------------
// 4. RENDERIZAR FORMULARIO
// ------------------------------------------------------------------
function renderizarFormularioEdicion(producto) {
    contenedorForm.innerHTML = `
        <form id="updateProduct-form" class="detail-confirm-card">
            <h3 class="nombre-producto">Editar Datos del Producto</h3>
            
            <input type="hidden" name="id" value="${producto.id}">

            <div class="form-group">
                <label class="form-label">Nombre:</label>
                <input type="text" name="nombre" class="form-input" required value="${producto.nombre}">
            </div>

            <div class="form-group">
                <label class="form-label">Precio ($):</label>
                <input type="number" step="0.01" name="precio" class="form-input" required value="${producto.precio}">
            </div>

            <div class="form-group">
                <label class="form-label">Categoría:</label>
                <select name="categoria" class="form-input" required>
                    <option value="hardware" ${producto.categoria === "hardware" ? "selected" : ""}>Hardware</option>
                    <option value="perifericos" ${producto.categoria === "perifericos" ? "selected" : ""}>Periféricos</option>
                </select>
            </div>

            <div class="form-group">
                <label class="form-label">URL de Imagen:</label>
                <input type="url" name="imagen" class="form-input" required value="${producto.imagen}">
            </div>

            <button type="submit" class="btn-submit">Guardar Cambios</button>
        </form>
        <div id="resultado-update"></div>
    `;

    const updateProductForm = document.getElementById("updateProduct-form");
    updateProductForm.addEventListener("submit", actualizarProducto);
}

// ------------------------------------------------------------------
// 5. ACTUALIZAR PRODUCTO 
// ------------------------------------------------------------------
async function actualizarProducto(event) {
    event.preventDefault(); 
    const resultadoUpdate = document.getElementById("resultado-update");

    // recogemos los datos en FormData 
    const formData = new FormData(event.target); 
    const data = Object.fromEntries(formData.entries()); 

    // casteamos los números
    data.precio = Number(data.precio);
    data.id = Number(data.id);

    // llamamos a la validación centralizada
    const errores = validarFormulario(data);

    if (errores.length > 0) {
        mostrarListaErrores(errores, resultadoUpdate);
        return;
    }

    try {
        const response = await fetch(urlBase, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        // manejamos una respuesta no ok del servidor (Ej: array de errores del backend)
        if (!response.ok) {
            if (result.listaErrores) {
                mostrarListaErrores(result.listaErrores, resultadoUpdate);
                return;
            }
            mostrarMensaje("error", result.message || "Error al guardar cambios.", resultadoUpdate);
            return;
        }

        mostrarMensaje("exito", "Producto modificado correctamente.", resultadoUpdate);

    } catch (error) {
        console.error("Error al modificar producto:", error);
        mostrarMensaje("error", "Error de red al actualizar el producto.", resultadoUpdate);
    }
}
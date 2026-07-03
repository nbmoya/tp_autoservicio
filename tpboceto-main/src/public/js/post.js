const postProductForm = document.getElementById("postProduct-form");
const contenedorMensajes = document.getElementById("contenedor-productos"); 
const urlBase = "http://localhost:8080/api";

// ------------------------------------------------------------------
//  Validación previa y recolección de errores
// ------------------------------------------------------------------
function validarFormulario(data) {
    const errores = [];

    // Validamos nombre
    if (!data.nombre || data.nombre.trim().length < 2) {
        errores.push("El nombre debe tener al menos 2 caracteres");
    }

    // Validamos precio 
    if (!data.precio || isNaN(data.precio) || Number(data.precio) <= 0) {
        errores.push("El precio debe ser un número mayor a 0");
    }

    // Validamos imagen
    if (!data.imagen || data.imagen.trim() === "") {
        errores.push("Debe incluirse una URL de imagen");
    }

    // Validamos categoria
    if (!data.categoria || data.categoria.trim() === "") {
        errores.push("Debe seleccionar una categoría");
    }

    return errores;
}

// ------------------------------------------------------------------
// funciones puras para inyectar HTML con clases CSS
// ------------------------------------------------------------------
function mostrarMensaje(type, message) {
    // Usa las clases que ya tenés en tu styles.css (.mensaje-exito, .mensaje-error)
    contenedorMensajes.innerHTML = `
        <p class="mensaje mensaje-${type}">${message}</p>
    `;
}

function mostrarListaErrores(array) {
    let htmlErrores = "";
    array.forEach(error => {
        htmlErrores += `<p class="mensaje mensaje-error">${error}</p>`;
    });
    contenedorMensajes.innerHTML = htmlErrores;
}

// ------------------------------------------------------------------
// FormData y Object.fromEntries()
// ------------------------------------------------------------------
if (postProductForm) {
    postProductForm.addEventListener("submit", async event => {
        event.preventDefault(); // Evitamos recarga

        // Convertimos el formulario en un objeto literal JS automáticamente
        const formData = new FormData(event.target);
        const data = Object.fromEntries(formData.entries());

        // Casteamos el precio a número (FormData devuelve todo en string)
        data.precio = Number(data.precio);

        // Llamamos a la función validadora
        const errores = validarFormulario(data);

        // Si el array trae errores, los mostramos y cortamos la ejecución
        if (errores.length > 0) {
            mostrarListaErrores(errores);
            return;
        }

        try {
            // Hacemos el POST al endpoint
            const response = await fetch(`${urlBase}/products`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            // Parseamos la respuesta
            const result = await response.json();

            // Manejamos las respuestas del backend si hay error (400, 404, 500)
            if (!response.ok) {
                // Por si tu backend devuelve un array de errores de algún middleware
                if (result.listaErrores) {
                    mostrarListaErrores(result.listaErrores);
                    return;
                }
                mostrarMensaje("error", result.message || "Error al crear el producto.");
                return;
            }

            // En caso de éxito
            mostrarMensaje("exito", result.message || "Producto creado correctamente.");
            postProductForm.reset(); // Limpiamos el formulario

        } catch (error) {
            console.error("Error al enviar los datos:", error);
            mostrarMensaje("error", "Error de red al procesar la solicitud.");
        }
    });
}
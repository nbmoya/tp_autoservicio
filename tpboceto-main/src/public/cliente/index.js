let listaProductos = [];

function obtenerCarrito() {
    let carrito = localStorage.getItem("carrito");
    return JSON.parse(carrito) || [];
}

function guardarCarrito(arrayCarrito) {
    localStorage.setItem("carrito", JSON.stringify(arrayCarrito));
    renderizarCarrito();
}

function sumarAlCarrito(id) {
    let carrito = obtenerCarrito();
    let itemExistente = carrito.find(item => item.id === id);
    let producto = listaProductos.find(p => p.id === id);

    if (itemExistente) {
        itemExistente.cantidad += 1;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            cantidad: 1
        });
    }
    guardarCarrito(carrito);
}

function restarDelCarrito(id) {
    let carrito = obtenerCarrito();
    let itemExistente = carrito.find(item => item.id === id);

    if (itemExistente) {
        itemExistente.cantidad -= 1;
        if (itemExistente.cantidad <= 0) {
            carrito = carrito.filter(item => item.id !== id);
        }
    }
    guardarCarrito(carrito);
}

function eliminarDelCarrito(id) {
    let carrito = obtenerCarrito();
    carrito = carrito.filter(item => item.id !== id);
    guardarCarrito(carrito);
}

function mostrarProductos(arrayProductos) {
    const contenedorHardware = document.getElementById("listado-hardware");
    const contenedorPerifericos = document.getElementById("listado-perifericos");

    if (!contenedorHardware || !contenedorPerifericos) return;

    let htmlHardware = "";
    let htmlPerifericos = "";

    arrayProductos.forEach(producto => {
        const cardHTML = `
            <li class="li-producto">
                <img class="img-producto" src="${producto.imagen}" alt="${producto.nombre}">
                <h3 class="nombre-producto">${producto.nombre}</h3>
                <p class="precio-producto">$${parseFloat(producto.precio).toLocaleString('es-AR')}</p>
                <button class="btn-sumar-a-carrito" onclick="sumarAlCarrito(${producto.id})">Agregar</button>
            </li>
        `;

        if (producto.categoria === "hardware") {
            htmlHardware += cardHTML;
        } else if (producto.categoria === "perifericos") {
            htmlPerifericos += cardHTML;
        }
    });

    contenedorHardware.innerHTML = htmlHardware || "<p class='mensaje-error'>No hay componentes de hardware activos.</p>";
    contenedorPerifericos.innerHTML = htmlPerifericos || "<p class='mensaje-error'>No hay perifericos activos.</p>";
}

function renderizarCarrito() {
    const contenedorCarrito = document.getElementById("lista-carrito");
    const totalCarrito = document.getElementById("total-carrito");
    if (!contenedorCarrito) return;

    const carrito = obtenerCarrito();
    let html = "";
    let total = 0;

    if (carrito.length === 0) {
        contenedorCarrito.innerHTML = "<p class='mensaje-error'>El carrito esta vacio.</p>";
        if (totalCarrito) totalCarrito.innerText = "0";
        return;
    }

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        html += `
            <li class="carrito-item">
                <div class="carrito-item-info">
                    <h4 class="carrito-item-title">${item.nombre}</h4>
                    <p class="carrito-item-sub">$${parseFloat(item.precio).toLocaleString('es-AR')} x ${item.cantidad}</p>
                </div>
                <div class="carrito-controles">
                    <button class="btn-control-cart" onclick="restarDelCarrito(${item.id})">-</button>
                    <span style="color: white; font-weight: bold;">${item.cantidad}</span>
                    <button class="btn-control-cart" onclick="sumarAlCarrito(${item.id})">+</button>
                    <button class="btn-delete-cart" onclick="eliminarDelCarrito(${item.id})">chau</button>
                </div>
            </li>
        `;
    });

    contenedorCarrito.innerHTML = html;
    if (totalCarrito) totalCarrito.innerText = total.toLocaleString('es-AR');
}

async function confirmarCompra() {
    const carrito = obtenerCarrito();
    if (carrito.length === 0) {
        alert("Tu carrito esta vacio.");
        return;
    }

    let nombreUsuario = sessionStorage.getItem("nombreUsuario");
    if (!nombreUsuario) {
        nombreUsuario = prompt("Por favor, ingresa tu nombre para finalizar la compra:");
        if (!nombreUsuario || nombreUsuario.trim() === "") {
            alert("Debes ingresar tu nombre para poder comprar.");
            return;
        }
        sessionStorage.setItem("nombreCliente", nombreUsuario);
    }

    const confirmar = confirm(`¿Estas seguro de confirmar tu compra por un total de $${calcularTotal(carrito).toLocaleString('es-AR')}?`);
    if (!confirmar) return;

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        let y = 40;
        doc.setFontSize(22);
        doc.text("TICKET DE COMPRA - AUTOSERVICIO PC", 40, y);
        y += 15;

        doc.setFontSize(12);
        doc.text(`Cliente: ${nombreUsuario}`, 40, y);
        doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 40, y + 6);
        y += 20;

        doc.setFontSize(14);
        doc.text("Detalle de Productos:", 40, y);
        y += 10;

        carrito.forEach(item => {
            doc.text(`${item.nombre} x${item.cantidad}`, 40, y);
            doc.text(`$${(item.precio * item.cantidad).toLocaleString('es-AR')}`, 150, y);
            y += 10;
        });

        y += 10;
        doc.setFontSize(16);
        doc.text(`Total a Pagar: $${calcularTotal(carrito).toLocaleString('es-AR')}`, 40, y);

        doc.save(`ticket-${nombreUsuario}-${Date.now()}.pdf`);

        const payload = {
            usuario_nombre: nombreUsuario,
            precio_total: calcularTotal(carrito),
            productos: carrito.map(item => ({
                producto_id: item.id,
                cantidad: item.cantidad
            }))
        };

        const response = await fetch("http://localhost:8080/api/sales", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            alert(data.message + "Tu ticket se ha descargado.");
            localStorage.clear();
            sessionStorage.clear();
            window.location.href = "index.html"; 
        } else {
            alert("Error: " + data.message);
        }

    } catch (error) {
        console.error("Error al procesar la compra:", error);
        alert("Error de red al intentar registrar la compra.");
    }
}

function calcularTotal(carrito) {
    return carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
}

async function cargarProductosDesdeBBDD() {
    try {
        const response = await fetch("http://localhost:8080/api/products");
        const data = await response.json();
        
        if (response.ok) {
            listaProductos = data.payload;
            mostrarProductos(listaProductos);
            renderizarCarrito();
        }
    } catch (error) {
        console.error("Error de red al cargar productos:", error);
    }
}

window.addEventListener("DOMContentLoaded", () => {
    cargarProductosDesdeBBDD();
    
    const btnConfirmar = document.getElementById("btn-confirmar-compra");
    if (btnConfirmar) {
        btnConfirmar.addEventListener("click", confirmarCompra);
    }
});



// ==========================================================================
// LÓGICA DE LA PANTALLA DE BIENVENIDA 
// ==========================================================================
const formBienvenida = document.getElementById("form-bienvenida");
const contenedorMensajes = document.getElementById("contenedor-mensajes"); 


function mostrarListaErrores(array) {
    let htmlErrores = "";
    array.forEach(error => {
        htmlErrores += `<p class="mensaje mensaje-error">${error}</p>`;
    });
    contenedorMensajes.innerHTML = htmlErrores;
}

if (formBienvenida) {
    formBienvenida.addEventListener("submit", (event) => {
        event.preventDefault(); 
        
        const formData = new FormData(event.target);
        const nombre = formData.get("nombre").trim();
        const errores = []; // array para acumular errores
        
        const regexLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

        // 1. validamos longitud
        if (nombre.length < 3 || nombre.length > 20) {
            errores.push("El nombre debe tener entre 3 y 20 letras.");
        }

        // 2. validamos caracteres
        if (!regexLetras.test(nombre)) {
            errores.push("El nombre no puede contener números ni símbolos.");
        }

        // si hay errores, los mostramos todos juntos y cortamos
        if (errores.length > 0) {
            mostrarListaErrores(errores);
            return;
        }

        // si pasa todo, guardamos y redirigimos
        sessionStorage.setItem("nombreUsuario", nombre);
        window.location.href = "productos.html";
    });
}
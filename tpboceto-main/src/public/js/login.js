document.getElementById("btn-accesoRapido").addEventListener("click", () => {
    document.getElementById("email").value = "admin@autoservicio.com";
    document.getElementById("password").value = "admin123";
});

document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const errorDiv = document.getElementById("login-error");

    errorDiv.style.display = "none";

    try {
        const response = await fetch("http://localhost:8080/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            sessionStorage.setItem("adminUser", JSON.stringify(data.usuario));
            window.location.href = "/dashboard/index";
        } else {
            errorDiv.innerText = data.message;
            errorDiv.style.display = "block";
        }
    } catch (error) {
        console.error("Error:", error);
        errorDiv.innerText = "Error de conexión con el servidor.";
        errorDiv.style.display = "block";
    }
});
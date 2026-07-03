const loggerURL = (req, res, next) => {
    let fecha = new Date();
    console.log(`[${fecha.toLocaleDateString()} ${fecha.toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
};

const validarId = (req, res, next) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ message: "El ID ingresado no es un número válido" });
    }
    next();
};

const categorias = ["hardware", "perifericos"];

const validarProducto = (req, res, next) => {
    const { categoria } = req.body;
    if (!categorias.includes(categoria)) {
        return res.status(400).json({ 
            message: `Categoría inválida. Solo se aceptan: ${categorias.join(", ")}` 
        });
    }
    next();
};

// Middleware para proteger el Backoffice
const requireLogin = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect("/login");
    }
    next();
};

export { loggerURL, validarId, validarProducto, requireLogin };
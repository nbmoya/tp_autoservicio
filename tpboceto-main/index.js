import express from "express";
import cors from "cors";
import session from "express-session"; 
import { productRoutes, viewRoutes, authRoutes, ventaRoutes } from "./src/api/routes/index.js";
import { __dirname, join } from "./src/api/utils/index.js";

const app = express();

// configuracion EJS
app.set("view engine", "ejs");
app.set("views", join(__dirname, "src/views"));

// Middlewares globales
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(join(__dirname, "src/public")));

// Middleware de sesion obligatorio
app.use(session({
    secret: process.env.SESSION_KEY || "mi_clave_secreta_super_segura_utn",
    resave: false,
    saveUninitialized: true
}));

// --- RUTAS DE LA API REST ---
app.use("/api/products", productRoutes);
app.use("/login", authRoutes); // Maneja el Login visual y sesión
app.use("/api/sales", ventaRoutes); // Registro del Carrito (Relación muchos a muchos)

// --- RUTAS VISUALES PROTEGIDAS (DASHBOARD EJS) ---
app.use("/dashboard", viewRoutes);

// Redireccion directa por defecto a la tienda cliente
app.get("/", (req, res) => {
    res.redirect("/cliente/index.html");
});

app.listen(8080, () => {
    console.log("=================================================");
    console.log("  Servidor Express Corriendo Correctamente       ");
    console.log("  Acceso Tienda Cliente: http://localhost:8080  ");
    console.log("  Acceso Dashboard Admin: http://localhost:8080/login ");
    console.log("=================================================");
});
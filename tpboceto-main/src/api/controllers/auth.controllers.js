import UserModels from "../models/user.models.js";
import bcrypt from "bcrypt";

export const loginView = (req, res) => {
    res.render("login", { 
        title: "Login", 
        about: "Introduzca sus credenciales de administrador" 
    });
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body; 

        if (!email || !password) {
            return res.render("login", {
                title: "Login",
                about: "Introduzca sus credenciales de administrador",
                error: "Todos los campos son obligatorios."
            });
        }

        const [rows] = await UserModels.getUserByEmail(email);
        
        if (!rows || rows.length === 0) {
            return res.render("login", {
                title: "Login",
                about: "Introduzca sus credenciales de administrador",
                error: "El usuario no se encuentra registrado."
            });
        }

        const usuario = rows.at(0); 

        let passwordValido = false;

        if (password === usuario.password) {
            passwordValido = true;
        } else {
            try {
                passwordValido = await bcrypt.compare(password, usuario.password);
            } catch (err) {
                passwordValido = false;
            }
        }
        
        if (!passwordValido) {
            return res.render("login", {
                title: "Login",
                about: "Introduzca sus credenciales de administrador",
                error: "Contrasena incorrecta."
            });
        }

        if (!usuario.es_admin) {
            return res.render("login", {
                title: "Login",
                about: "Introduzca sus credenciales de administrador",
                error: "Acceso denegado. No posees rol de administrador."
            });
        }

        req.session.user = {
            id: usuario.id,
            nombre: usuario.nombre,
            email: usuario.email
        };

        res.redirect("/dashboard/index");

    } catch (error) {
        console.error("Error en el login: ", error);
        res.status(500).render("login", {
            title: "Login",
            about: "Introduzca sus credenciales de administrador",
            error: "Error interno del servidor."
        });
    }
};

export const loginDestroy = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Error al cerrar sesion: ", err);
            return res.status(500).send("No se pudo cerrar la sesion.");
        }
        res.redirect("/login");
    });
};
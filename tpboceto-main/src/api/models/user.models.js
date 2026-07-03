import connection from "../database/db.js";

const getUserByEmail = (email) => {
    const sql = "SELECT * FROM usuarios WHERE email = ?";
    return connection.query(sql, [email]);
};

const insertAdminUser = (nombre, email, passwordEncriptada) => {
    const sql = "INSERT INTO usuarios (nombre, email, password, es_admin) VALUES (?, ?, ?, 1)";
    return connection.query(sql, [nombre, email, passwordEncriptada]);
};

export default {
    getUserByEmail,
    insertAdminUser
};
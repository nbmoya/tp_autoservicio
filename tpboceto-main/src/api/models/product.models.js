import connection from "../database/db.js";

const seleccionarActivos = () => {
    const sql = "SELECT id, nombre, precio, categoria, imagen FROM products WHERE activo = 1";
    return connection.query(sql);
};

const seleccionarTodos = () => {
    const sql = "SELECT id, nombre, precio, categoria, imagen, activo FROM products";
    return connection.query(sql);
};

const seleccionarPorId = (id) => {
    const sql = "SELECT id, nombre, precio, categoria, imagen, activo FROM products WHERE id = ?";
    return connection.query(sql, [id]);
};

const insertarProducto = (nombre, imagen, categoria, precio) => {
    const sql = "INSERT INTO products (nombre, imagen, categoria, precio, activo) VALUES (?, ?, ?, ?, 1)";
    return connection.query(sql, [nombre, imagen, categoria, precio]);
};

const actualizarProducto = (id, nombre, imagen, categoria, precio) => {
    const sql = "UPDATE products SET nombre = ?, imagen = ?, categoria = ?, precio = ? WHERE id = ?";
    return connection.query(sql, [nombre, imagen, categoria, precio, id]);
};

const desactivarProducto = (id) => {
    const sql = "UPDATE products SET activo = 0 WHERE id = ?";
    return connection.query(sql, [id]);
};

const activarProducto = (id) => {
    const sql = "UPDATE products SET activo = 1 WHERE id = ?";
    return connection.query(sql, [id]);
};

export default {
    seleccionarActivos,
    seleccionarTodos,
    seleccionarPorId,
    insertarProducto,
    actualizarProducto,
    desactivarProducto,
    activarProducto
};
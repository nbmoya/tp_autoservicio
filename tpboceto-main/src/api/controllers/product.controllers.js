import ProductModels from "../models/product.models.js";

export const getAllProducts = async (req, res) => {
    try {
        const isAdmin = req.query.admin === "true";
        const [rows] = isAdmin 
            ? await ProductModels.seleccionarTodos() 
            : await ProductModels.seleccionarActivos();
            
        res.status(200).json({ payload: rows, total: rows.length });
    } catch (error) {
        console.error("Error al obtener productos: ", error);
        res.status(500).json({ message: "Error interno del servidor" });
    }
};

export const getProductById = async (req, res) => {
    try {
        const id = req.params.id;
        const [rows] = await ProductModels.seleccionarPorId(id);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: "Producto no encontrado" });
        }
        res.status(200).json({ payload: rows.at(0) });
    } catch (error) {
        console.error("Error al obtener producto: ", error);
        res.status(500).json({ message: "Error interno del servidor" });
    }
};

export const crearProducto = async (req, res) => {
    try {
        const { nombre, categoria, precio, imagen } = req.body;
        
        if (!nombre || !categoria || !precio || !imagen) {
            return res.status(400).json({ message: "Faltan datos requeridos (nombre, categoria, precio, imagen)." });
        }

        await ProductModels.insertarProducto(nombre, imagen, categoria, precio);
        res.status(201).json({ message: "Producto creado con exito" });
    } catch (error) {
        console.error("Error al crear producto: ", error);
        res.status(500).json({ message: "Error interno del servidor" });
    }
};

export const modificarProducto = async (req, res) => {
    try {
        const { id, nombre, categoria, precio, imagen } = req.body;

        if (!id || !nombre || !categoria || !precio || !imagen) {
            return res.status(400).json({ message: "Faltan datos obligatorios para modificar." });
        }

        const [existe] = await ProductModels.seleccionarPorId(id);
        if (existe.length === 0) {
            return res.status(404).json({ message: "El producto no existe." });
        }

        await ProductModels.actualizarProducto(id, nombre, imagen, categoria, precio);
        res.status(200).json({ message: "Producto modificado con exito" });
    } catch (error) {
        console.error("Error al modificar producto: ", error);
        res.status(500).json({ message: "Error interno del servidor" });
    }
};

export const reactivarProducto = async (req, res) => {
    try {
        const id = req.params.id;
        const [existe] = await ProductModels.seleccionarPorId(id);
        
        if (existe.length === 0) {
            return res.status(404).json({ message: "Producto no encontrado." });
        }

        await ProductModels.activarProducto(id);
        res.status(200).json({ message: "Producto reactivado correctamente" });
    } catch (error) {
        console.error("Error al reactivar: ", error);
        res.status(500).json({ message: "Error interno del servidor" });
    }
};

export const removerProducto = async (req, res) => {
    try {
        const id = req.params.id;
        const [existe] = await ProductModels.seleccionarPorId(id);
        
        if (existe.length === 0) {
            return res.status(404).json({ message: "Producto no encontrado." });
        }

        await ProductModels.desactivarProducto(id);
        res.status(200).json({ message: "Producto dado de baja logicamente con exito" });
    } catch (error) {
        console.error("Error al dar de baja logica: ", error);
        res.status(500).json({ message: "Error interno del servidor" });
    }
};
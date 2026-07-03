import connection from "../database/db.js";

export const crearVenta = async (req, res) => {
    const { usuario_nombre, precio_total, productos } = req.body; 

    if (!usuario_nombre || !precio_total || !productos || !Array.isArray(productos) || productos.length === 0) {
        return res.status(400).json({ message: "Datos de compra invalidos o vacios." });
    }

    const conn = await connection.getConnection();

    try {
        await conn.beginTransaction();

        const sqlVenta = "INSERT INTO ventas (usuario_nombre, fecha, precio_total) VALUES (?, NOW(), ?)";
        const [resultVenta] = await conn.query(sqlVenta, [usuario_nombre, precio_total]);
        const ventaId = resultVenta.insertId;

        const sqlIntermedia = "INSERT INTO ventas_productos (venta_id, producto_id, cantidad) VALUES (?, ?, ?)";
        for (const prod of productos) {
            const { producto_id, cantidad } = prod;
            if (!producto_id || !cantidad) {
                throw new Error("Formato de producto no valido.");
            }
            await conn.query(sqlIntermedia, [ventaId, producto_id, cantidad]);
        }

        await conn.commit();
        res.status(201).json({ 
            message: "Compra registrada con exito en el servidor.",
            id_venta: ventaId 
        });

    } catch (error) {
        await conn.rollback();
        console.error("Error al procesar la venta: ", error);
        res.status(500).json({ message: "Error interno, no se pudo registrar la compra." });
    } finally {
        conn.release();
    }
};

export const traerVentas = async (req, res) => {
    try {
        const [ventas] = await connection.query("SELECT * FROM ventas ORDER BY fecha DESC");
        const resultadoFinal = [];

        for (const venta of ventas) {
            const [productos] = await connection.query(
                `SELECT p.id, p.nombre, p.precio, p.categoria, vp.cantidad 
                 FROM products p 
                 INNER JOIN ventas_productos vp ON p.id = vp.producto_id 
                 WHERE vp.venta_id = ?`,
                [venta.id]
            );
            resultadoFinal.push({
                ...venta,
                productos
            });
        }

        res.status(200).json({ payload: resultadoFinal });
    } catch (error) {
        console.error("Error al traer listado de ventas: ", error);
        res.status(500).json({ message: "Error interno del servidor" });
    }
};
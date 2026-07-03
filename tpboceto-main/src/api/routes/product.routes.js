import { Router } from "express";
import { validarId, validarProducto } from "../middlewares/middlewares.js";
import { getAllProducts, getProductById, crearProducto, modificarProducto, removerProducto, reactivarProducto} from "../controllers/product.controllers.js";

const router = Router();

// Endpoints REST de la API de Productos
router.get("/", getAllProducts);
router.get("/:id", validarId, getProductById);
router.post("/", validarProducto, crearProducto);
router.put("/", validarProducto, modificarProducto);
router.put("/reactivar/:id", validarId, reactivarProducto); 
router.delete("/:id", validarId, removerProducto);          

export default router;
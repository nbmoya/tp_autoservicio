import { Router } from "express";
import { crearVenta, traerVentas } from "../controllers/venta.controllers.js";

const router = Router();

router.post("/", crearVenta);
router.get("/", traerVentas);

export default router;
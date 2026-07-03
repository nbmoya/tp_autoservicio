import { Router } from "express";
import { login, loginView, loginDestroy } from "../controllers/auth.controllers.js";

const router = Router();

router.get("/", loginView); 
router.post("/", login);     
router.get("/destroy", loginDestroy); 

export default router;

